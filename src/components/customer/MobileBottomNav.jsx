import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Wrench,
  Users,
  CalendarCheck,
  UserCircle,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const MOBILE_TABS = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/customer/services', label: 'Services', icon: Wrench },
  { to: '/customer/workers', label: 'Workers', icon: Users },
  { to: '/customer/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/customer/profile', label: 'Profile', icon: UserCircle },
];

/**
 * Fixed bottom tab bar displayed on mobile viewports (< lg) for quick one-thumb navigation.
 */
export default function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur-sm lg:hidden"
    >
      <div className="grid grid-cols-5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors',
                  isActive
                    ? 'text-primary font-semibold'
                    : 'text-ink-secondary hover:text-ink'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-secondary' : 'text-ink-secondary'
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate max-w-full">{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
