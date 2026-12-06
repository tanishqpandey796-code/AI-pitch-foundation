import { NavLink, Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';
import Badge from './Badge';

/**
 * Shared navigation list used by both desktop Sidebar and mobile ResponsiveNav.
 */
export function SidebarNavList({ items = [], onNavigate }) {
  return (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary navigation">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink-secondary hover:bg-background hover:text-ink'
              )
            }
          >
            {({ isActive }) => (
              <>
                {Icon && (
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-secondary' : 'text-ink-secondary'
                    )}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{item.label}</span>
                {item.badge > 0 && (
                  <span className="ml-auto inline-flex min-w-[20px] items-center justify-center rounded-full bg-secondary px-1.5 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

/**
 * Shared brand header block for sidebar and mobile drawer.
 */
export function SidebarBrand({ portalName, badgeVariant = 'primary', rightSlot }) {
  return (
    <div className="flex h-16 items-center justify-between gap-2 border-b border-border px-4">
      <Link
        to="/"
        className="flex min-w-0 items-center gap-2.5 text-ink hover:opacity-90"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
          <ShieldCheck className="h-5 w-5 text-secondary" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <span className="block truncate text-sm font-bold tracking-tight text-ink">
            DirectPro
          </span>
          <span className="block truncate text-[11px] font-medium text-ink-secondary">
            Direct Services
          </span>
        </div>
      </Link>
      <div className="flex shrink-0 items-center gap-1.5">
        {portalName && <Badge variant={badgeVariant}>{portalName}</Badge>}
        {rightSlot}
      </div>
    </div>
  );
}

/**
 * Desktop fixed-width sidebar navigation.
 */
export default function Sidebar({
  portalName,
  badgeVariant = 'primary',
  navItems = [],
  footer,
  className,
}) {
  return (
    <aside
      className={cn(
        'hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-surface',
        className
      )}
    >
      <SidebarBrand portalName={portalName} badgeVariant={badgeVariant} />
      <SidebarNavList items={navItems} />
      {footer && (
        <div className="border-t border-border p-3">{footer}</div>
      )}
    </aside>
  );
}
