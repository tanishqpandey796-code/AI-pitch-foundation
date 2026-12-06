import mongoose from 'mongoose';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { ACCOUNT_STATUSES, USER_ROLES } from '../constants/userRoles.js';
import { ApiError } from '../utils/ApiError.js';
import { emitToUser } from '../socket/socketEmitter.js';

/**
 * Persists a notification in MongoDB first, then emits real-time event
 * to the recipient's authenticated Socket.IO user room if connected.
 */
export async function createAndEmitNotification({
  userId,
  title,
  message,
  type = 'system',
  relatedBooking = null,
}) {
  if (!userId) return null;

  const notification = await Notification.create({
    user: userId,
    title: String(title || '').slice(0, 120),
    message: String(message || '').slice(0, 400),
    type,
    relatedBooking: relatedBooking || null,
  });

  emitToUser(userId, 'notification:new', {
    notification: notification?.toJSON ? notification.toJSON() : notification,
  });

  return notification;
}

export async function notifyActiveAdmins({
  title,
  message,
  type = 'system',
  relatedBooking = null,
}) {
  if (mongoose.connection.readyState !== 1) return [];

  const admins = await User.find({
    role: USER_ROLES.ADMIN,
    accountStatus: ACCOUNT_STATUSES.ACTIVE,
  }).select('_id');

  if (!admins.length) return [];

  return Promise.all(
    admins.map((admin) =>
      createAndEmitNotification({
        userId: admin._id,
        title,
        message,
        type,
        relatedBooking,
      })
    )
  );
}

export async function listUserNotifications(userId, query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = { user: userId };
  if (query.unreadOnly === 'true' || query.unreadOnly === true) {
    filter.isRead = false;
  }

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate('relatedBooking', 'bookingCode serviceTitle status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: userId, isRead: false }),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      unreadCount,
    },
  };
}

export async function getUnreadNotificationCount(userId) {
  const unreadCount = await Notification.countDocuments({
    user: userId,
    isRead: false,
  });
  return { unreadCount };
}

export async function markNotificationAsRead(notificationId, userId) {
  const updated = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { $set: { isRead: true } },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(404, 'Notification not found');
  }

  return updated;
}

export async function markAllUserNotificationsRead(userId) {
  const result = await Notification.updateMany(
    { user: userId, isRead: false },
    { $set: { isRead: true } }
  );

  return { modifiedCount: result.modifiedCount || 0 };
}
