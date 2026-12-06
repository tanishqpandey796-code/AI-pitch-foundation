import { NotificationDropdown } from '@/components/common';
import { useSocket } from '@/context/SocketContext';

function formatNotificationTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function AdminNotificationMenu() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useSocket();

  const items = notifications.map((n) => ({
    id: n._id,
    title: n.title,
    message: n.message,
    time: formatNotificationTime(n.createdAt),
    unread: !n.isRead,
    to: n.type === 'verification' ? '/admin/workers' : '/admin/bookings',
  }));

  return (
    <NotificationDropdown
      title="Console Alerts"
      ariaLabel="Admin notifications"
      badgeClassName="bg-primary"
      items={items}
      emptyMessage="No console alerts yet. Worker verification & booking moderation alerts will appear here."
      onItemClick={markNotificationRead}
      onMarkAllRead={markAllNotificationsRead}
    />
  );
}
