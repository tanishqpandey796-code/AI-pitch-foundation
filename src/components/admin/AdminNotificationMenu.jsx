import { NotificationDropdown } from '@/components/common';
import { useAdmin } from '@/context/AdminContext';

/**
 * Admin TopNav notification menu connected to AdminContext.
 */
export default function AdminNotificationMenu() {
  const { notifications, markAllNotificationsRead, markNotificationRead } =
    useAdmin();

  return (
    <NotificationDropdown
      title="Console Alerts"
      ariaLabel="Admin notifications"
      badgeClassName="bg-primary"
      items={notifications}
      onMarkAllRead={markAllNotificationsRead}
      onItemClick={markNotificationRead}
    />
  );
}
