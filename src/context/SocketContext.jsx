import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import { getAccessToken, registerTokenListener } from '../services/api';
import {
  connectSocket,
  disconnectSocket,
  refreshSocketAuth,
} from '../services/socketService';
import * as notificationApi from '../services/notificationService';
import * as chatApi from '../services/chatService';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [socketConnected, setSocketConnected] = useState(false);
  const [socketError, setSocketError] = useState('');
  const activeConversationRef = useRef(null);

  const setActiveConversationId = useCallback((conversationId) => {
    activeConversationRef.current = conversationId || null;
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated || !user?._id) return;
    try {
      const result = await notificationApi.listNotifications({ limit: 25 });
      setNotifications(result.items);
      setUnreadNotificationCount(
        result.meta?.unreadCount ??
          result.items.filter((n) => !n.isRead).length
      );
    } catch {
      // Non-fatal: dropdown still preserves last fetched state
    }
  }, [isAuthenticated, user?._id]);

  const refreshUnreadMessages = useCallback(async () => {
    if (
      !isAuthenticated ||
      !user?._id ||
      !['customer', 'worker'].includes(user.role)
    ) {
      setUnreadMessageCount(0);
      return;
    }
    try {
      const result = await chatApi.listConversations({ limit: 50 });
      setUnreadMessageCount(result.meta?.totalUnreadMessages ?? 0);
    } catch {
      // Non-fatal
    }
  }, [isAuthenticated, user?._id, user?.role]);

  useEffect(() => {
    const unsubscribeTokens = registerTokenListener((token) => {
      if (!token) {
        disconnectSocket();
        setSocketConnected(false);
      } else if (isAuthenticated && user?._id) {
        refreshSocketAuth(token);
      }
    });
    return unsubscribeTokens;
  }, [isAuthenticated, user?._id]);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      disconnectSocket();
      setSocketConnected(false);
      setSocketError('');
      setNotifications([]);
      setUnreadNotificationCount(0);
      setUnreadMessageCount(0);
      return undefined;
    }

    refreshNotifications();
    refreshUnreadMessages();

    const token = getAccessToken();
    const socket = connectSocket(token);
    if (!socket) return undefined;

    const handleConnect = () => {
      setSocketConnected(true);
      setSocketError('');
    };

    const handleDisconnect = () => {
      setSocketConnected(false);
    };

    const handleConnectError = (err) => {
      setSocketConnected(false);
      setSocketError(err?.message || 'Real-time connection interrupted.');
    };

    const handleNewNotification = (payload) => {
      const item = payload?.notification;
      if (!item?._id) return;
      setNotifications((prev) => {
        if (prev.some((existing) => existing._id === item._id)) return prev;
        return [item, ...prev].slice(0, 30);
      });
      if (!item.isRead) {
        setUnreadNotificationCount((c) => c + 1);
      }
    };

    const handleNewMessage = (msg) => {
      if (!msg?._id) return;
      const recipientId = String(msg.recipientId?._id || msg.recipientId || '');
      const convId = String(msg.conversationId || '');
      if (
        recipientId === String(user._id) &&
        convId !== String(activeConversationRef.current || '')
      ) {
        setUnreadMessageCount((c) => c + 1);
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('notification:new', handleNewNotification);
    socket.on('message:new', handleNewMessage);

    if (socket.connected) {
      setSocketConnected(true);
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('notification:new', handleNewNotification);
      socket.off('message:new', handleNewMessage);
    };
  }, [
    isAuthenticated,
    user?._id,
    refreshNotifications,
    refreshUnreadMessages,
  ]);

  const markNotificationRead = useCallback(async (notificationId) => {
    const updated = await notificationApi.markNotificationRead(notificationId);
    setNotifications((prev) =>
      prev.map((item) =>
        item._id === notificationId ? { ...item, isRead: true } : item
      )
    );
    setUnreadNotificationCount((prev) => Math.max(0, prev - 1));
    return updated;
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await notificationApi.markAllNotificationsRead();
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnreadNotificationCount(0);
  }, []);

  const value = useMemo(
    () => ({
      notifications,
      unreadNotificationCount,
      unreadMessageCount,
      socketConnected,
      socketError,
      setActiveConversationId,
      refreshNotifications,
      refreshUnreadMessages,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      notifications,
      unreadNotificationCount,
      unreadMessageCount,
      socketConnected,
      socketError,
      setActiveConversationId,
      refreshNotifications,
      refreshUnreadMessages,
      markNotificationRead,
      markAllNotificationsRead,
    ]
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useSocket must be used inside SocketProvider');
  }
  return ctx;
}
