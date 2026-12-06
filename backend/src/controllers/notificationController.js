import {
  getUnreadNotificationCount,
  listUserNotifications,
  markAllUserNotificationsRead,
  markNotificationAsRead,
} from '../services/notificationService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const result = await listUserNotifications(req.user._id, req.query);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        result.items,
        'Notifications fetched successfully',
        result.meta
      )
    );
});

export const getNotificationsUnreadCount = asyncHandler(async (req, res) => {
  const result = await getUnreadNotificationCount(req.user._id);
  res
    .status(200)
    .json(
      new ApiResponse(200, result, 'Unread notification count fetched')
    );
});

export const patchNotificationRead = asyncHandler(async (req, res) => {
  const updated = await markNotificationAsRead(req.params.id, req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, updated, 'Notification marked as read'));
});

export const patchAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await markAllUserNotificationsRead(req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, result, 'All notifications marked as read'));
});
