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

export default function WorkerNotificationMenu() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useSocket();

  const items = notifications.map((n) => {
    let to = '/worker/bookings';
    if (n.type === 'verification') {
      to = '/worker/profile';
    } else if (n.title?.toLowerCase().includes('new booking request')) {
      to = '/worker/requests';
    }

    return {
      id: n._id,
      title: n.title,
      message: n.message,
      time: formatNotificationTime(n.createdAt),
      unread: !n.isRead,
      to,
    };
  });

  return (
    <NotificationDropdown
      title="Notifications"
      ariaLabel="Worker notifications"
      badgeClassName="bg-secondary"
      items={items}
      emptyMessage="No notifications yet. Booking requests and verification updates will appear here in real time."
      onItemClick={markNotificationRead}
      onMarkAllRead={markAllNotificationsRead}
    />
  );
}
