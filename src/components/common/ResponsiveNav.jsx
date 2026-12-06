import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { PORTAL_LINKS } from '@/utils/navigation';
import { SidebarBrand, SidebarNavList } from './Sidebar';

/**
 * Mobile slide-over navigation drawer for viewports below the lg breakpoint.
 */
export default function ResponsiveNav({
  isOpen,
  onClose,
  portalName,
  badgeVariant = 'primary',
  navItems = [],
  footer,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`${portalName} navigation`}
    >
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-elevated">
        <SidebarBrand
          portalName={portalName}
          badgeVariant={badgeVariant}
          rightSlot={
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-ink-secondary hover:bg-background hover:text-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          }
        />

        <div className="flex flex-1 flex-col overflow-y-auto">
          <SidebarNavList items={navItems} onNavigate={onClose} />

          <div className="border-t border-border px-4 py-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Switch Area
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {PORTAL_LINKS.map((portal) => (
                <Link
                  key={portal.key}
                  to={portal.to}
                  onClick={onClose}
                  className="flex min-h-[36px] items-center justify-center rounded-md border border-border bg-background px-2 text-xs font-medium text-ink hover:bg-primary-light hover:text-primary"
                >
                  {portal.label}
                </Link>
              ))}
            </div>
          </div>

          {footer && <div className="border-t border-border p-3">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
