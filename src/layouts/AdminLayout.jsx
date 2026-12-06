import { Link, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  ClipboardList,
  Layers,
  BarChart3,
  Home,
} from 'lucide-react';
import { Sidebar, TopNav, ResponsiveNav } from '@/components/common';
import { useDisclosure } from '@/hooks/useDisclosure';

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/workers', label: 'Workers', icon: ShieldCheck },
  { to: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
  { to: '/admin/categories', label: 'Categories', icon: Layers },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

/**
 * Dedicated application layout for the platform Admin console.
 */
export default function AdminLayout() {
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
        portalName="Admin"
        badgeVariant="neutral"
        navItems={ADMIN_NAV_ITEMS}
        footer={sidebarFooter}
      />

      <ResponsiveNav
        isOpen={mobileMenu.isOpen}
        onClose={mobileMenu.close}
        portalName="Admin"
        badgeVariant="neutral"
        navItems={ADMIN_NAV_ITEMS}
        footer={sidebarFooter}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          portalLabel="Admin Console"
          badgeVariant="neutral"
          currentPortal="admin"
          onOpenMobileMenu={mobileMenu.open}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
