import { NotificationDropdown } from '@/components/common';
import { useCustomer } from '@/context/CustomerContext';

/**
 * Customer TopNav notification menu connected to CustomerContext.
 */
export default function NotificationMenu() {
  const { notifications, markAllNotificationsRead, markNotificationRead } =
    useCustomer();

  return (
    <NotificationDropdown
      title="Notifications"
      ariaLabel="Notifications"
      badgeClassName="bg-secondary"
      items={notifications}
      onMarkAllRead={markAllNotificationsRead}
      onItemClick={markNotificationRead}
    />
  );
}
