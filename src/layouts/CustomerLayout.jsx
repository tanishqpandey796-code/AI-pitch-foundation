import { Link, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Wrench,
  Users,
  CalendarCheck,
  MessageSquare,
  UserCircle,
  Home,
  AlertCircle,
} from 'lucide-react';
import { Button, Sidebar, TopNav, ResponsiveNav } from '@/components/common';
import {
  LocationSelector,
  NotificationMenu,
  CustomerProfileMenu,
  MobileBottomNav,
  CustomerBookingModal,
} from '@/components/customer';
import { CustomerProvider, useCustomer } from '@/context/CustomerContext';
import { useSocket } from '@/context/SocketContext';
import { useDisclosure } from '@/hooks/useDisclosure';

function buildCustomerNavItems(unreadMessageCount) {
  return [
    { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/customer/services', label: 'Browse Services', icon: Wrench },
    { to: '/customer/workers', label: 'Find Workers', icon: Users },
    { to: '/customer/bookings', label: 'My Bookings', icon: CalendarCheck },
    {
      to: '/customer/messages',
      label: 'Messages',
      icon: MessageSquare,
      badge: unreadMessageCount,
    },
    { to: '/customer/profile', label: 'My Profile', icon: UserCircle },
  ];
}

function CustomerLayoutShell() {
  const mobileMenu = useDisclosure(false);
  const { error, reloadCustomerData } = useCustomer();
  const { unreadMessageCount } = useSocket();
  const navItems = buildCustomerNavItems(unreadMessageCount);

  const sidebarFooter = (
    <Link
      to="/"
      className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-background hover:text-ink"
    >
      <Home className="h-4 w-4" aria-hidden="true" />
      <span>Back to Public Home</span>
    </Link>
  );

  const headerActions = (
    <div className="flex items-center gap-2 sm:gap-2.5">
      <LocationSelector compact className="hidden sm:inline-flex" />
      <NotificationMenu />
      <CustomerProfileMenu />
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-ink">
      <Sidebar
        portalName="Customer"
        badgeVariant="primary"
        navItems={navItems}
        footer={sidebarFooter}
      />

      <ResponsiveNav
        isOpen={mobileMenu.isOpen}
        onClose={mobileMenu.close}
        portalName="Customer"
        badgeVariant="primary"
        navItems={navItems}
        footer={sidebarFooter}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          portalLabel="Customer Portal"
          badgeVariant="primary"
          currentPortal="customer"
          showPortalSwitcher={false}
          onOpenMobileMenu={mobileMenu.open}
          actions={headerActions}
        />

        {/* Compact mobile location bar directly beneath header on < sm screens */}
        <div className="border-b border-border bg-surface px-4 py-2.5 sm:hidden">
          <LocationSelector />
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-8">
          {error && (
            <div
              role="alert"
              className="mb-5 flex flex-col gap-3 rounded-xl border border-error/25 bg-error-light px-4 py-3 text-xs text-error sm:flex-row sm:items-center sm:justify-between sm:text-sm"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <Button size="sm" variant="outline" onClick={reloadCustomerData}>
                Retry
              </Button>
            </div>
          )}

          <Outlet />
        </main>
      </div>

      <MobileBottomNav />
      <CustomerBookingModal />
    </div>
  );
}

/**
 * Dedicated application layout for the Customer portal.
 */
export default function CustomerLayout() {
  return (
    <CustomerProvider>
      <CustomerLayoutShell />
    </CustomerProvider>
  );
}
