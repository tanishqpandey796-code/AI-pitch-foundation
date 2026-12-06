import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { ChatConversation } from '../models/ChatConversation.js';
import { ChatMessage } from '../models/ChatMessage.js';
import { BOOKING_STATUS } from '../constants/bookingStatus.js';
import { USER_ROLES } from '../constants/userRoles.js';
import { ApiError } from '../utils/ApiError.js';
import { emitToConversation, emitToUser } from '../socket/socketEmitter.js';

export const CHAT_READABLE_STATUSES = Object.freeze([
  BOOKING_STATUS.ACCEPTED,
  BOOKING_STATUS.CONFIRMED,
  BOOKING_STATUS.IN_PROGRESS,
  BOOKING_STATUS.COMPLETED,
  BOOKING_STATUS.CANCELLED,
]);

export const CHAT_WRITABLE_STATUSES = Object.freeze([
  BOOKING_STATUS.ACCEPTED,
  BOOKING_STATUS.CONFIRMED,
  BOOKING_STATUS.IN_PROGRESS,
  BOOKING_STATUS.COMPLETED,
]);

export async function ensureConversationForBooking(booking) {
  if (!booking || !CHAT_READABLE_STATUSES.includes(booking.status)) {
    return null;
  }

  return ChatConversation.findOneAndUpdate(
    { bookingId: booking._id },
    {
      $setOnInsert: {
        bookingId: booking._id,
        customerId: booking.customer,
        workerId: booking.worker,
        participants: [booking.customer, booking.worker],
        lastMessage: '',
        lastMessageAt: booking.updatedAt || booking.createdAt || new Date(),
      },
    },
    { upsert: true, new: true }
  );
}

export function assertConversationParticipant(conversation, user) {
  if (!user || ![USER_ROLES.CUSTOMER, USER_ROLES.WORKER].includes(user.role)) {
    throw new ApiError(
      403,
      'Chat is restricted to customer and worker booking participants'
    );
  }

  const userIdStr = String(user._id);
  const isParticipant =
    String(conversation.customerId?._id || conversation.customerId) === userIdStr ||
    String(conversation.workerId?._id || conversation.workerId) === userIdStr;

  if (!isParticipant) {
    throw new ApiError(403, 'You are not authorized to access this conversation');
  }
}

export async function resolveAuthorizedConversation(identifier, user) {
  if (!user || ![USER_ROLES.CUSTOMER, USER_ROLES.WORKER].includes(user.role)) {
    throw new ApiError(
      403,
      'Only customer and worker participants can access booking conversations'
    );
  }

  let conversation = await ChatConversation.findOne({
    $or: [{ _id: identifier }, { bookingId: identifier }],
  })
    .populate('bookingId', 'bookingCode serviceTitle status scheduledDate timeSlot')
    .populate('customerId', 'name avatarUrl role')
    .populate('workerId', 'name avatarUrl role');

  if (!conversation) {
    const booking = await Booking.findById(identifier);
    if (!booking) {
      throw new ApiError(404, 'Conversation not found');
    }

    const userIdStr = String(user._id);
    if (
      String(booking.customer) !== userIdStr &&
      String(booking.worker) !== userIdStr
    ) {
      throw new ApiError(403, 'You are not authorized to access this booking chat');
    }

    if (!CHAT_READABLE_STATUSES.includes(booking.status)) {
      throw new ApiError(
        400,
        'Chat becomes available once the worker accepts the booking'
      );
    }

    const created = await ensureConversationForBooking(booking);
    conversation = await ChatConversation.findById(created._id)
      .populate('bookingId', 'bookingCode serviceTitle status scheduledDate timeSlot')
      .populate('customerId', 'name avatarUrl role')
      .populate('workerId', 'name avatarUrl role');
  }

  assertConversationParticipant(conversation, user);
  return conversation;
}

export async function listUserConversations(user, query = {}) {
  if (![USER_ROLES.CUSTOMER, USER_ROLES.WORKER].includes(user.role)) {
    throw new ApiError(403, 'Only customers and workers have booking conversations');
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  // Backfill conversations lazily for eligible accepted+ bookings
  const ownerFilter =
    user.role === USER_ROLES.CUSTOMER
      ? { customer: user._id }
      : { worker: user._id };

  const eligibleBookings = await Booking.find({
    ...ownerFilter,
    status: { $in: CHAT_READABLE_STATUSES },
  }).select('_id customer worker status createdAt updatedAt');

  if (eligibleBookings.length > 0) {
    await Promise.all(
      eligibleBookings.map((booking) => ensureConversationForBooking(booking))
    );
  }

  const convFilter = { participants: user._id };
  const [conversations, total] = await Promise.all([
    ChatConversation.find(convFilter)
      .populate('bookingId', 'bookingCode serviceTitle status scheduledDate timeSlot')
      .populate('customerId', 'name avatarUrl role')
      .populate('workerId', 'name avatarUrl role')
      .sort({ lastMessageAt: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    ChatConversation.countDocuments(convFilter),
  ]);

  const convIds = conversations.map((c) => c._id);
  const unreadAgg =
    convIds.length > 0
      ? await ChatMessage.aggregate([
          {
            $match: {
              conversationId: { $in: convIds },
              recipientId: new mongoose.Types.ObjectId(String(user._id)),
              readAt: null,
            },
          },
          { $group: { _id: '$conversationId', count: { $sum: 1 } } },
        ])
      : [];

  const unreadMap = new Map(
    unreadAgg.map((entry) => [String(entry._id), entry.count])
  );

  const totalUnreadMessages = await ChatMessage.countDocuments({
    recipientId: user._id,
    readAt: null,
  });

  const items = conversations.map((conv) => {
    const obj = conv.toJSON();
    return {
      ...obj,
      unreadCount: unreadMap.get(String(conv._id)) || 0,
      canSend: CHAT_WRITABLE_STATUSES.includes(obj.bookingId?.status),
    };
  });

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      totalUnreadMessages,
    },
  };
}

export async function listConversationMessages(conversationId, user, query = {}) {
  const conversation = await resolveAuthorizedConversation(conversationId, user);
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 50));
  const skip = (page - 1) * limit;

  const filter = { conversationId: conversation._id };
  const [latestDescending, total] = await Promise.all([
    ChatMessage.find(filter)
      .populate('senderId', 'name avatarUrl role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ChatMessage.countDocuments(filter),
  ]);

  const items = latestDescending.reverse().map((m) => m.toJSON());

  return {
    conversation: {
      ...conversation.toJSON(),
      canSend: CHAT_WRITABLE_STATUSES.includes(conversation.bookingId?.status),
    },
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function sendMessageToConversation({
  conversationId,
  user,
  rawMessage,
}) {
  if (typeof rawMessage !== 'string') {
    throw new ApiError(400, 'Message must be plain text');
  }
  const trimmed = rawMessage.trim();
  if (!trimmed) {
    throw new ApiError(400, 'Message cannot be empty');
  }
  if (trimmed.length > 2000) {
    throw new ApiError(400, 'Message cannot exceed 2000 characters');
  }

  const conversation = await resolveAuthorizedConversation(conversationId, user);
  const bookingId = conversation.bookingId?._id || conversation.bookingId;
  const booking = await Booking.findById(bookingId);

  if (!booking) {
    throw new ApiError(404, 'Associated booking not found');
  }

  if (!CHAT_WRITABLE_STATUSES.includes(booking.status)) {
    throw new ApiError(
      400,
      `New messages cannot be sent when booking is ${booking.status}`
    );
  }

  const customerIdStr = String(
    conversation.customerId?._id || conversation.customerId
  );
  const workerIdStr = String(
    conversation.workerId?._id || conversation.workerId
  );
  const senderId = user._id;
  const recipientId =
    String(senderId) === customerIdStr ? workerIdStr : customerIdStr;

  const now = new Date();
  const created = await ChatMessage.create({
    conversationId: conversation._id,
    bookingId: booking._id,
    senderId,
    recipientId,
    message: trimmed,
    messageType: 'text',
    deliveredAt: now,
  });

  await ChatConversation.findByIdAndUpdate(conversation._id, {
    $set: {
      lastMessage: trimmed,
      lastMessageAt: created.createdAt || now,
    },
  });

  const populated = await ChatMessage.findById(created._id).populate(
    'senderId',
    'name avatarUrl role'
  );
  const payload = populated.toJSON();

  emitToConversation(conversation._id, 'message:new', payload);
  emitToUser(recipientId, 'message:new', payload);
  emitToUser(senderId, 'message:delivered', {
    conversationId: String(conversation._id),
    messageId: String(created._id),
    deliveredAt: created.deliveredAt,
  });

  return payload;
}

export async function markConversationMessagesRead(conversationId, user) {
  const conversation = await resolveAuthorizedConversation(conversationId, user);

  const unreadDocs = await ChatMessage.find({
    conversationId: conversation._id,
    recipientId: user._id,
    readAt: null,
  }).select('_id');

  const messageIds = unreadDocs.map((d) => String(d._id));
  const readAt = new Date();

  if (messageIds.length > 0) {
    await ChatMessage.updateMany(
      { _id: { $in: unreadDocs.map((d) => d._id) } },
      { $set: { readAt } }
    );
  }

  const customerIdStr = String(
    conversation.customerId?._id || conversation.customerId
  );
  const workerIdStr = String(
    conversation.workerId?._id || conversation.workerId
  );
  const otherParticipantId =
    String(user._id) === customerIdStr ? workerIdStr : customerIdStr;

  const readEvent = {
    conversationId: String(conversation._id),
    readerId: String(user._id),
    readAt: readAt.toISOString(),
    messageIds,
  };

  if (messageIds.length > 0) {
    emitToConversation(conversation._id, 'message:read', readEvent);
    emitToUser(otherParticipantId, 'message:read', readEvent);
  }

  return {
    conversationId: String(conversation._id),
    updatedCount: messageIds.length,
    readAt,
    messageIds,
  };
}
