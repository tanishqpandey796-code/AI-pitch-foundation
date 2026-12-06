import { NotificationDropdown } from '@/components/common';

export default function AdminNotificationMenu() {
  return (
    <NotificationDropdown
      title="Console Alerts"
      ariaLabel="Admin notifications"
      badgeClassName="bg-primary"
      items={[]}
      emptyMessage="No live console alerts. Platform alert streaming is coming soon."
    />
  );
}
