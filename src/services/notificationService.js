import apiClient from './api';

export async function listNotifications(params = {}) {
  const { data } = await apiClient.get('/notifications', { params });
  return {
    items: data.data || [],
    meta: data.meta || {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 1,
      unreadCount: 0,
    },
  };
}

export async function getUnreadNotificationCount() {
  const { data } = await apiClient.get('/notifications/unread-count');
  return data.data?.unreadCount ?? 0;
}

export async function markNotificationRead(id) {
  const { data } = await apiClient.patch(`/notifications/${id}/read`);
  return data.data;
}

export async function markAllNotificationsRead() {
  const { data } = await apiClient.patch('/notifications/read-all');
  return data.data;
}
