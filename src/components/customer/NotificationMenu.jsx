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

export default function NotificationMenu() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useSocket();

  const items = notifications.map((n) => ({
    id: n._id,
    title: n.title,
    message: n.message,
    time: formatNotificationTime(n.createdAt),
    unread: !n.isRead,
    to: n.relatedBooking ? '/customer/bookings' : '/customer/dashboard',
  }));

  return (
    <NotificationDropdown
      title="Notifications"
      ariaLabel="Customer notifications"
      badgeClassName="bg-secondary"
      items={items}
      emptyMessage="No notifications yet. Booking updates will appear here in real time."
      onItemClick={markNotificationRead}
      onMarkAllRead={markAllNotificationsRead}
    />
  );
}
