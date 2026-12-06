import { Link, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  CalendarClock,
  Briefcase,
  UserCheck,
  Home,
} from 'lucide-react';
import { Sidebar, TopNav, ResponsiveNav } from '@/components/common';
import { useDisclosure } from '@/hooks/useDisclosure';

const WORKER_NAV_ITEMS = [
  { to: '/worker/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/worker/requests', label: 'Job Requests', icon: Inbox },
  { to: '/worker/bookings', label: 'Bookings', icon: CalendarClock },
  { to: '/worker/services', label: 'My Services', icon: Briefcase },
  { to: '/worker/profile', label: 'Profile', icon: UserCheck },
];

/**
 * Dedicated application layout for the Worker (Service Professional) portal.
 */
export default function WorkerLayout() {
  const mobileMenu = useDisclosure(false);

  const sidebarFooter = (
    <Link
      to="/"
      className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-background hover:text-ink"
    >
      <Home className="h-4 w-4" aria-hidden="true" />
      <span>Back to Public Home</span>
    </Link>
  );

  return (
    <div className="flex min-h-screen bg-background text-ink">
      <Sidebar
        portalName="Worker"
        badgeVariant="secondary"
        navItems={WORKER_NAV_ITEMS}
        footer={sidebarFooter}
      />

      <ResponsiveNav
        isOpen={mobileMenu.isOpen}
        onClose={mobileMenu.close}
        portalName="Worker"
        badgeVariant="secondary"
        navItems={WORKER_NAV_ITEMS}
        footer={sidebarFooter}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          portalLabel="Worker Portal"
          badgeVariant="secondary"
          currentPortal="worker"
          onOpenMobileMenu={mobileMenu.open}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
