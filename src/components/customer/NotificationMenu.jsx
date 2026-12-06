import { NotificationDropdown } from '@/components/common';

/**
 * Customer TopNav notification menu.
 * Live notification polling/push is reserved for a future backend update.
 */
export default function NotificationMenu() {
  return (
    <NotificationDropdown
      title="Notifications"
      ariaLabel="Notifications"
      badgeClassName="bg-secondary"
      items={[]}
      emptyMessage="Live notifications will appear here once notification APIs are connected."
    />
  );
}
