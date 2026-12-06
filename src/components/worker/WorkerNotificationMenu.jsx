import { NotificationDropdown } from '@/components/common';

export default function WorkerNotificationMenu() {
  return (
    <NotificationDropdown
      title="Notifications"
      ariaLabel="Worker notifications"
      badgeClassName="bg-secondary"
      items={[]}
      emptyMessage="No live alerts available. Real-time worker notifications are coming soon."
    />
  );
}
