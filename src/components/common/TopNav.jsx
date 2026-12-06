import { Link } from 'react-router-dom';
import { Menu, ArrowLeftRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { PORTAL_LINKS } from '@/utils/navigation';
import Badge from './Badge';

/**
 * Top application bar displayed above main content on desktop and mobile.
 */
export default function TopNav({
  portalLabel,
  badgeVariant = 'primary',
  currentPortal,
  onOpenMobileMenu,
  showPortalSwitcher = true,
  actions,
  className,
}) {
  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6',
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border bg-surface text-ink hover:bg-background lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex min-w-0 items-center gap-2.5">
          <span className="truncate text-sm font-semibold text-ink sm:text-base">
            {portalLabel}
          </span>
          <Badge variant={badgeVariant} dot className="hidden sm:inline-flex">
            Direct Platform
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {showPortalSwitcher && (
          <nav
            aria-label="Portal switcher"
            className="hidden md:flex items-center gap-1 rounded-lg border border-border bg-background p-1"
          >
            <ArrowLeftRight
              className="mx-1.5 h-3.5 w-3.5 text-ink-secondary"
              aria-hidden="true"
            />
            {PORTAL_LINKS.map((portal) => {
              const isCurrent = currentPortal === portal.key;
              return (
                <Link
                  key={portal.to}
                  to={portal.to}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                    isCurrent
                      ? 'bg-surface text-primary shadow-sm'
                      : 'text-ink-secondary hover:text-ink'
                  )}
                >
                  {portal.label}
                </Link>
              );
            })}
          </nav>
        )}

        {actions}
      </div>
    </header>
  );
}
