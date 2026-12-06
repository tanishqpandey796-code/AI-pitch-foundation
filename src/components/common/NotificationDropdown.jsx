import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useClickOutside } from '@/hooks/useClickOutside';
import { cn } from '@/utils/cn';

/**
 * Shared header notification bell and dropdown list reused across Customer,
 * Worker, and Admin layouts.
 */
export default function NotificationDropdown({
  title = 'Notifications',
  ariaLabel = 'Notifications',
  badgeClassName = 'bg-secondary',
  items = [],
  emptyMessage = 'No live notifications available yet.',
  onMarkAllRead,
  onItemClick,
}) {
  const menu = useDisclosure(false);
  const containerRef = useRef(null);

  useClickOutside(containerRef, menu.isOpen, menu.close);

  const unreadCount = items.filter((item) => item.unread).length;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={menu.toggle}
        aria-label={`${ariaLabel} (${unreadCount} unread)`}
        aria-expanded={menu.isOpen}
        className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition-colors hover:bg-background hover:text-ink"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            className={cn(
              'absolute right-2 top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white',
              badgeClassName
            )}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {menu.isOpen && (
        <div
          role="region"
          aria-label={title}
          className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-surface shadow-elevated"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-sm font-semibold text-ink">{title}</span>
            {unreadCount > 0 && onMarkAllRead && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 divide-y divide-border overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-ink-secondary">
                {emptyMessage}
              </p>
            ) : (
              items.map((item) => {
                const content = (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-ink">
                        {item.title}
                      </p>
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
                  </>
                );

                const sharedClass = cn(
                  'block w-full px-4 py-3 text-left transition-colors hover:bg-background',
                  item.unread && 'bg-primary-light/40'
                );

                if (item.to) {
                  return (
                    <Link
                      key={item.id}
                      to={item.to}
                      onClick={() => {
                        onItemClick?.(item.id);
                        menu.close();
                      }}
                      className={sharedClass}
                    >
                      {content}
                    </Link>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onItemClick?.(item.id)}
                    className={sharedClass}
                  >
                    {content}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
