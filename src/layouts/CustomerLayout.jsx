import { Link, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Wrench,
  Users,
  CalendarCheck,
  UserCircle,
  Home,
} from 'lucide-react';
import { Sidebar, TopNav, ResponsiveNav } from '@/components/common';
import { useDisclosure } from '@/hooks/useDisclosure';

const CUSTOMER_NAV_ITEMS = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/customer/services', label: 'Services', icon: Wrench },
  { to: '/customer/workers', label: 'Professionals', icon: Users },
  { to: '/customer/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/customer/profile', label: 'Profile', icon: UserCircle },
];

/**
 * Dedicated application layout for the Customer portal.
 */
export default function CustomerLayout() {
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
        portalName="Customer"
        badgeVariant="primary"
        navItems={CUSTOMER_NAV_ITEMS}
        footer={sidebarFooter}
      />

      <ResponsiveNav
        isOpen={mobileMenu.isOpen}
        onClose={mobileMenu.close}
        portalName="Customer"
        badgeVariant="primary"
        navItems={CUSTOMER_NAV_ITEMS}
        footer={sidebarFooter}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          portalLabel="Customer Portal"
          badgeVariant="primary"
          currentPortal="customer"
          onOpenMobileMenu={mobileMenu.open}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
