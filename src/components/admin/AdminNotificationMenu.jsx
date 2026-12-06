import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useClickOutside } from '@/hooks/useClickOutside';
import { cn } from '@/utils/cn';

/**
 * Admin TopNav notification bell and dropdown list.
 */
export default function AdminNotificationMenu() {
  const { notifications, markAllNotificationsRead, markNotificationRead } =
    useAdmin();
  const menu = useDisclosure(false);
  const containerRef = useRef(null);

  useClickOutside(containerRef, menu.isOpen, menu.close);

  const unreadCount = notifications.filter((item) => item.unread).length;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={menu.toggle}
        aria-label={`Admin notifications (${unreadCount} unread)`}
        aria-expanded={menu.isOpen}
        className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition-colors hover:bg-background hover:text-ink"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute right-2 top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {menu.isOpen && (
        <div
          role="region"
          aria-label="Admin notifications"
          className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-surface shadow-elevated"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-sm font-semibold text-ink">
              Console Alerts
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 divide-y divide-border overflow-y-auto">
            {notifications.map((item) => (
              <Link
                key={item.id}
                to={item.to || '/admin/dashboard'}
                onClick={() => {
                  markNotificationRead(item.id);
                  menu.close();
                }}
                className={cn(
                  'block px-4 py-3 transition-colors hover:bg-background',
                  item.unread && 'bg-primary-light/40'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-ink">{item.title}</p>
                  {item.unread && (
                    <span
                      className="mt-1 h-2 w-2 shrink-0 rounded-full bg-secondary"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {item.message}
                </p>
                <p className="mt-1 text-[11px] text-ink-secondary/80">
                  {item.time}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
