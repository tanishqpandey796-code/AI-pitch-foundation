import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCheck,
  Lock,
  MessageSquare,
  RefreshCw,
  Send,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import * as chatApi from '@/services/chatService';
import { getApiErrorMessage } from '@/services/api';
import {
  emitSocketEvent,
  emitSocketWithAck,
  getSocket,
  onSocketEvent,
} from '@/services/socketService';
import { buildInitialsAvatar } from '@/utils/avatars';
import {
  BOOKING_STATUS_BADGE_VARIANT,
  formatBookingStatus,
} from '@/utils/statusFormat';
import Badge from './Badge';
import Button from './Button';
import Card from './Card';
import EmptyState from './EmptyState';
import LoadingSpinner from './LoadingSpinner';
import { cn } from '@/utils/cn';

const MAX_MESSAGE_LENGTH = 2000;

function formatShortTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function getOtherParticipant(conversation, currentUserId) {
  if (!conversation) return { name: 'Participant', avatarUrl: '' };
  const custId = String(
    conversation.customerId?._id || conversation.customerId || ''
  );
  return String(currentUserId) === custId
    ? conversation.workerId || { name: 'Worker' }
    : conversation.customerId || { name: 'Customer' };
}

/**
 * Shared responsive booking-based chat workspace for Customer and Worker portals.
 */
export default function ChatWorkspace({
  portalRole = 'customer',
  basePath = '/customer/messages',
}) {
  const navigate = useNavigate();
  const { conversationId: routeParamId } = useParams();
  const [searchParams] = useSearchParams();
  const bookingIdParam = searchParams.get('bookingId');

  const { user } = useAuth();
  const {
    socketConnected,
    setActiveConversationId,
    refreshUnreadMessages,
  } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [listError, setListError] = useState('');
  const [threadError, setThreadError] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [typingUser, setTypingUser] = useState('');

  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingSentRef = useRef(false);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const loadConversations = useCallback(async () => {
    setLoadingConversations(true);
    setListError('');
    try {
      const result = await chatApi.listConversations({ limit: 50 });
      setConversations(result.items);
      return result.items;
    } catch (err) {
      setListError(getApiErrorMessage(err, 'Failed to load conversations.'));
      return [];
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Select active conversation from URL param, ?bookingId=, or first available item
  const targetIdentifier = routeParamId || bookingIdParam || '';

  useEffect(() => {
    if (!conversations.length && !targetIdentifier) {
      setSelectedConversation(null);
      setActiveConversationId(null);
      return;
    }

    if (targetIdentifier) {
      const matched = conversations.find(
        (c) =>
          String(c._id) === String(targetIdentifier) ||
          String(c.bookingId?._id || c.bookingId) === String(targetIdentifier)
      );
      if (matched) {
        setSelectedConversation(matched);
        return;
      }
      // Still allow resolving directly via REST if user came from booking link
      setSelectedConversation({ _id: targetIdentifier, isPendingLookup: true });
      return;
    }

    if (!selectedConversation && conversations.length > 0) {
      setSelectedConversation(conversations[0]);
    }
  }, [
    conversations,
    targetIdentifier,
    selectedConversation,
    setActiveConversationId,
  ]);

  const activeConvId = selectedConversation?._id || '';

  // Fetch message history & join Socket.IO conversation room
  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      setActiveConversationId(null);
      return undefined;
    }

    let cancelled = false;
    setLoadingMessages(true);
    setThreadError('');
    setTypingUser('');

    async function openThread() {
      try {
        const res = await chatApi.getConversationMessages(activeConvId, {
          limit: 100,
        });
        if (cancelled) return;

        const resolvedConv = res.conversation;
        setSelectedConversation(resolvedConv);
        setActiveConversationId(resolvedConv?._id || activeConvId);
        setMessages(res.items);

        // Ensure conversation exists in sidebar list
        if (resolvedConv?._id) {
          setConversations((prev) => {
            const exists = prev.some((c) => c._id === resolvedConv._id);
            const updatedList = exists
              ? prev.map((c) =>
                  c._id === resolvedConv._id ? { ...c, unreadCount: 0 } : c
                )
              : [{ ...resolvedConv, unreadCount: 0 }, ...prev];
            return updatedList;
          });

          await chatApi.markConversationRead(resolvedConv._id).catch(() => {});
          refreshUnreadMessages();

          if (getSocket()?.connected) {
            emitSocketWithAck('conversation:join', {
              conversationId: resolvedConv._id,
            }).catch(() => {});
            emitSocketWithAck('message:read', {
              conversationId: resolvedConv._id,
            }).catch(() => {});
          }
        }
      } catch (err) {
        if (!cancelled) {
          setThreadError(
            getApiErrorMessage(err, 'Unable to load booking conversation.')
          );
          setMessages([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingMessages(false);
        }
      }
    }

    openThread();

    return () => {
      cancelled = true;
      setActiveConversationId(null);
    };
  }, [activeConvId, setActiveConversationId, refreshUnreadMessages]);

  // Re-join active conversation room whenever socket reconnects
  useEffect(() => {
    if (socketConnected && selectedConversation?._id && !selectedConversation.isPendingLookup) {
      emitSocketWithAck('conversation:join', {
        conversationId: selectedConversation._id,
      }).catch(() => {});
    }
  }, [
    socketConnected,
    selectedConversation?._id,
    selectedConversation?.isPendingLookup,
  ]);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, scrollToBottom]);

  // Subscribe to real-time socket events
  useEffect(() => {
    const cleanNew = onSocketEvent('message:new', (incoming) => {
      if (!incoming?._id) return;
      const msgConvId = String(incoming.conversationId || '');
      const senderId = String(incoming.senderId?._id || incoming.senderId || '');

      // Update sidebar preview & unread counts
      setConversations((prev) => {
        const next = prev.map((conv) => {
          if (String(conv._id) !== msgConvId) return conv;
          const isCurrent =
            String(selectedConversation?._id || '') === msgConvId;
          const shouldIncrement =
            !isCurrent && senderId !== String(user?._id);
          return {
            ...conv,
            lastMessage: incoming.message,
            lastMessageAt: incoming.createdAt,
            unreadCount: isCurrent
              ? 0
              : (conv.unreadCount || 0) + (shouldIncrement ? 1 : 0),
          };
        });
        return [...next].sort(
          (a, b) =>
            new Date(b.lastMessageAt || b.updatedAt || 0) -
            new Date(a.lastMessageAt || a.updatedAt || 0)
        );
      });

      if (String(selectedConversation?._id || '') === msgConvId) {
        setTypingUser('');
        setMessages((prev) => {
          if (prev.some((m) => String(m._id) === String(incoming._id))) {
            return prev;
          }
          return [...prev, incoming];
        });

        if (senderId !== String(user?._id)) {
          chatApi.markConversationRead(msgConvId).catch(() => {});
          emitSocketWithAck('message:read', {
            conversationId: msgConvId,
          }).catch(() => {});
          refreshUnreadMessages();
        }
      }
    });

    const cleanRead = onSocketEvent('message:read', (event) => {
      if (!event?.conversationId) return;
      if (String(selectedConversation?._id || '') !== String(event.conversationId)) {
        return;
      }
      if (String(event.readerId) === String(user?._id)) return;

      const idSet = new Set(event.messageIds || []);
      setMessages((prev) =>
        prev.map((m) =>
          idSet.has(String(m._id)) ||
          String(m.senderId?._id || m.senderId) === String(user?._id)
            ? { ...m, readAt: m.readAt || event.readAt }
            : m
        )
      );
    });

    const cleanTypingStart = onSocketEvent('typing:start', (event) => {
      if (
        String(event?.conversationId) ===
          String(selectedConversation?._id || '') &&
        String(event?.userId) !== String(user?._id)
      ) {
        setTypingUser(event.name || 'Typing');
      }
    });

    const cleanTypingStop = onSocketEvent('typing:stop', (event) => {
      if (
        String(event?.conversationId) ===
          String(selectedConversation?._id || '') &&
        String(event?.userId) !== String(user?._id)
      ) {
        setTypingUser('');
      }
    });

    return () => {
      cleanNew();
      cleanRead();
      cleanTypingStart();
      cleanTypingStop();
    };
  }, [selectedConversation?._id, user?._id, refreshUnreadMessages]);

  const stopTypingSignal = useCallback(
    (convId) => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      if (isTypingSentRef.current && convId) {
        emitSocketEvent('typing:stop', { conversationId: convId });
        isTypingSentRef.current = false;
      }
    },
    []
  );

  const handleDraftChange = (e) => {
    const val = e.target.value;
    setDraft(val);
    if (sendError) setSendError('');

    const convId = selectedConversation?._id;
    if (!convId || !selectedConversation?.canSend) return;

    if (val.trim() && !isTypingSentRef.current) {
      emitSocketEvent('typing:start', { conversationId: convId });
      isTypingSentRef.current = true;
    }

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      stopTypingSignal(convId);
    }, 1800);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!selectedConversation?._id || sending) return;

    const trimmed = draft.trim();
    if (!trimmed) {
      setSendError('Please type a message before sending.');
      return;
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setSendError(`Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }

    setSending(true);
    setSendError('');
    stopTypingSignal(selectedConversation._id);

    try {
      let sentMsg = null;
      if (getSocket()?.connected) {
        const ack = await emitSocketWithAck('message:send', {
          conversationId: selectedConversation._id,
          message: trimmed,
        });
        sentMsg = ack?.data || null;
      } else {
        sentMsg = await chatApi.sendConversationMessage(
          selectedConversation._id,
          trimmed
        );
      }

      if (sentMsg?._id) {
        setMessages((prev) =>
          prev.some((m) => String(m._id) === String(sentMsg._id))
            ? prev
            : [...prev, sentMsg]
        );
        setConversations((prev) =>
          prev.map((c) =>
            String(c._id) === String(selectedConversation._id)
              ? {
                  ...c,
                  lastMessage: sentMsg.message,
                  lastMessageAt: sentMsg.createdAt,
                }
              : c
          )
        );
      }
      setDraft('');
    } catch (err) {
      setSendError(getApiErrorMessage(err, 'Failed to send message.'));
    } finally {
      setSending(false);
    }
  };

  const handleSelectConversation = (conv) => {
    stopTypingSignal(selectedConversation?._id);
    setSelectedConversation(conv);
    navigate(`${basePath}/${conv._id}`);
  };

  const activeBooking = selectedConversation?.bookingId;
  const activeOther = useMemo(
    () => getOtherParticipant(selectedConversation, user?._id),
    [selectedConversation, user?._id]
  );

  const canWrite = Boolean(selectedConversation?.canSend);
  const showMobileThread = Boolean(routeParamId || bookingIdParam);

  if (loadingConversations && conversations.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading booking conversations..." />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Messages</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Direct booking conversations between customers and verified workers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={socketConnected ? 'success' : 'neutral'} dot>
            {socketConnected ? (
              <span className="inline-flex items-center gap-1">
                <Wifi className="h-3 w-3" /> Live
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <WifiOff className="h-3 w-3" /> Offline Sync
              </span>
            )}
          </Badge>
          <Button
            size="sm"
            variant="outline"
            leftIcon={RefreshCw}
            onClick={loadConversations}
          >
            Refresh
          </Button>
        </div>
      </div>

      {listError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-error/25 bg-error-light px-4 py-3 text-sm text-error"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{listError}</span>
        </div>
      )}

      {conversations.length === 0 && !targetIdentifier ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations unlocked yet"
          description={
            portalRole === 'customer'
              ? 'Booking chat unlocks automatically once a worker accepts your booking request.'
              : 'Accept an incoming booking request to start chatting directly with your customer.'
          }
          action={
            <Button
              onClick={() =>
                navigate(
                  portalRole === 'customer'
                    ? '/customer/bookings'
                    : '/worker/requests'
                )
              }
            >
              {portalRole === 'customer'
                ? 'View My Bookings'
                : 'View Booking Requests'}
            </Button>
          }
        />
      ) : (
        <Card
          padding="none"
          className="grid min-h-[540px] grid-cols-1 overflow-hidden lg:grid-cols-12"
        >
          {/* Left Pane: Conversation List */}
          <aside
            aria-label="Conversation list"
            className={cn(
              'border-b border-border bg-surface lg:col-span-4 lg:border-b-0 lg:border-r',
              showMobileThread && 'hidden lg:block'
            )}
          >
            <div className="border-b border-border px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Booking Threads ({conversations.length})
              </p>
            </div>

            <div className="max-h-[540px] divide-y divide-border overflow-y-auto">
              {conversations.map((conv) => {
                const other = getOtherParticipant(conv, user?._id);
                const isSelected =
                  String(selectedConversation?._id) === String(conv._id);
                const bookingInfo = conv.bookingId || {};
                const unread = Number(conv.unreadCount || 0);

                return (
                  <button
                    key={conv._id}
                    type="button"
                    onClick={() => handleSelectConversation(conv)}
                    className={cn(
                      'flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-background',
                      isSelected && 'bg-primary-light/50'
                    )}
                  >
                    <img
                      src={
                        other.avatarUrl ||
                        buildInitialsAvatar(other.name || 'User')
                      }
                      alt={other.name || 'User'}
                      className="h-10 w-10 shrink-0 rounded-full border border-border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-ink">
                          {other.name || 'Booking Participant'}
                        </p>
                        {conv.lastMessageAt && (
                          <span className="shrink-0 text-[11px] text-ink-secondary">
                            {formatShortTime(conv.lastMessageAt)}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs font-medium text-primary">
                        {bookingInfo.bookingCode} &middot;{' '}
                        {bookingInfo.serviceTitle}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-ink-secondary">
                          {conv.lastMessage || 'No messages yet — say hello!'}
                        </p>
                        {unread > 0 && (
                          <span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-secondary px-1.5 text-[11px] font-bold text-white">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Pane: Active Chat Window */}
          <section
            aria-label="Chat window"
            className={cn(
              'flex flex-col bg-background/40 lg:col-span-8',
              !showMobileThread &&
                conversations.length > 0 &&
                'hidden lg:flex'
            )}
          >
            {!selectedConversation ? (
              <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-ink-secondary">
                Select a booking conversation to view messages.
              </div>
            ) : loadingMessages ? (
              <div className="flex flex-1 items-center justify-center p-10">
                <LoadingSpinner text="Loading chat history..." />
              </div>
            ) : threadError ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <AlertCircle className="h-8 w-8 text-error" />
                <p className="text-sm font-medium text-error">{threadError}</p>
                {showMobileThread && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(basePath)}
                  >
                    Back to Conversations
                  </Button>
                )}
              </div>
            ) : (
              <>
                {/* Thread Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate(basePath)}
                      aria-label="Back to conversation list"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-ink hover:bg-background lg:hidden"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <img
                      src={
                        activeOther.avatarUrl ||
                        buildInitialsAvatar(activeOther.name || 'Participant')
                      }
                      alt={activeOther.name || 'Participant'}
                      className="h-10 w-10 shrink-0 rounded-full border border-border object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {activeOther.name || 'Participant'}
                      </p>
                      <p className="truncate text-xs text-ink-secondary">
                        {activeBooking?.bookingCode} &middot;{' '}
                        {activeBooking?.serviceTitle}
                      </p>
                    </div>
                  </div>

                  {activeBooking?.status && (
                    <Badge
                      variant={
                        BOOKING_STATUS_BADGE_VARIANT[activeBooking.status] ||
                        'neutral'
                      }
                    >
                      {formatBookingStatus(activeBooking.status)}
                    </Badge>
                  )}
                </div>

                {/* Messages Scroll Area */}
                <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[380px]">
                  {messages.length === 0 ? (
                    <div className="py-12 text-center text-xs text-ink-secondary">
                      Conversation unlocked. Send a plain-text message to coordinate service details.
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isOwn =
                        String(msg.senderId?._id || msg.senderId) ===
                        String(user?._id);

                      return (
                        <div
                          key={msg._id}
                          className={cn(
                            'flex flex-col',
                            isOwn ? 'items-end' : 'items-start'
                          )}
                        >
                          <div
                            className={cn(
                              'max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm whitespace-pre-wrap break-words',
                              isOwn
                                ? 'bg-primary text-white rounded-br-sm'
                                : 'border border-border bg-surface text-ink rounded-bl-sm'
                            )}
                          >
                            {msg.message}
                          </div>

                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-ink-secondary">
                            <span>{formatShortTime(msg.createdAt)}</span>
                            {isOwn && (
                              <span
                                className={cn(
                                  'inline-flex items-center gap-0.5',
                                  msg.readAt ? 'text-secondary font-medium' : ''
                                )}
                              >
                                {msg.readAt ? (
                                  <>
                                    <CheckCheck className="h-3.5 w-3.5" />
                                    Read
                                  </>
                                ) : (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    Delivered
                                  </>
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}

                  {typingUser && (
                    <p className="text-xs italic text-secondary">
                      {typingUser} is typing...
                    </p>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Composer */}
                <div className="border-t border-border bg-surface p-3 sm:p-4">
                  {!canWrite ? (
                    <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-ink-secondary">
                      <Lock className="h-4 w-4 shrink-0" />
                      <span>
                        New messages are disabled because this booking is{' '}
                        <strong>
                          {formatBookingStatus(activeBooking?.status || '')}
                        </strong>
                        . History remains readable.
                      </span>
                    </div>
                  ) : (
                    <form onSubmit={handleSend} className="space-y-2">
                      {sendError && (
                        <p role="alert" className="text-xs text-error">
                          {sendError}
                        </p>
                      )}
                      <div className="flex items-end gap-2">
                        <input
                          type="text"
                          value={draft}
                          maxLength={MAX_MESSAGE_LENGTH + 50}
                          onChange={handleDraftChange}
                          placeholder="Type your message..."
                          aria-label="Chat message input"
                          className="min-h-[42px] flex-1 rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:bg-surface focus:outline-none"
                        />
                        <Button
                          type="submit"
                          disabled={sending || !draft.trim()}
                          loading={sending}
                          leftIcon={Send}
                        >
                          Send
                        </Button>
                      </div>
                      <div className="flex justify-between text-[11px] text-ink-secondary">
                        <span>Plain text only &middot; Booking scoped</span>
                        <span>
                          {draft.length} / {MAX_MESSAGE_LENGTH}
                        </span>
                      </div>
                    </form>
                  )}
                </div>
              </>
            )}
          </section>
        </Card>
      )}
    </div>
  );
}
