import { NotificationDropdown } from '@/components/common';
import { useWorker } from '@/context/WorkerContext';

/**
 * Worker TopNav notification menu connected to WorkerContext.
 */
export default function WorkerNotificationMenu() {
  const { notifications, markAllNotificationsRead, markNotificationRead } =
    useWorker();

  return (
    <NotificationDropdown
      title="Notifications"
      ariaLabel="Worker notifications"
      badgeClassName="bg-secondary"
      items={notifications}
      onMarkAllRead={markAllNotificationsRead}
      onItemClick={markNotificationRead}
    />
  );
}
