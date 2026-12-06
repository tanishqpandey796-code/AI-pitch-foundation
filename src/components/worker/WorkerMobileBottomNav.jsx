import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  CalendarClock,
  Briefcase,
  UserCheck,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const MOBILE_TABS = [
  { to: '/worker/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/worker/requests', label: 'Requests', icon: Inbox },
  { to: '/worker/bookings', label: 'Bookings', icon: CalendarClock },
  { to: '/worker/services', label: 'Services', icon: Briefcase },
  { to: '/worker/profile', label: 'Profile', icon: UserCheck },
];

/**
 * Fixed mobile bottom navigation for Worker viewports below lg.
 */
export default function WorkerMobileBottomNav() {
  return (
    <nav
      aria-label="Worker mobile navigation"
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
                  <span className="max-w-full truncate">{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
