import { Link, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  ClipboardList,
  CreditCard,
  Layers,
  BarChart3,
  Home,
  CheckCircle2,
  AlertCircle,
  Info,
  X,
  RefreshCw,
} from 'lucide-react';
import { Sidebar, TopNav, ResponsiveNav, Button } from '@/components/common';
import {
  AdminBreadcrumbs,
  AdminNotificationMenu,
  AdminProfileMenu,
} from '@/components/admin';
import { AdminProvider, useAdmin } from '@/context/AdminContext';
import { useDisclosure } from '@/hooks/useDisclosure';
import { cn } from '@/utils/cn';

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/workers', label: 'Workers', icon: ShieldCheck },
  { to: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/categories', label: 'Categories', icon: Layers },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

function AdminLayoutShell() {
  const mobileMenu = useDisclosure(false);
  const { feedback, dismissFeedback, error, reloadAdminData } = useAdmin();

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
      <AdminNotificationMenu />
      <AdminProfileMenu />
    </div>
  );

  const FeedbackIcon =
    feedback?.type === 'success'
      ? CheckCircle2
      : feedback?.type === 'error'
        ? AlertCircle
        : Info;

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
          showPortalSwitcher={false}
          onOpenMobileMenu={mobileMenu.open}
          actions={headerActions}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AdminBreadcrumbs />

          {error && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error/25 bg-error-light px-4 py-3 text-xs sm:text-sm text-error">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-medium">{error}</span>
              </div>
              <Button variant="outline" size="sm" onClick={reloadAdminData}>
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={cn(
                'mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm',
                feedback.type === 'success' &&
                  'border-success/25 bg-success-light text-success',
                feedback.type === 'error' &&
                  'border-error/25 bg-error-light text-error',
                feedback.type === 'neutral' &&
                  'border-primary/20 bg-primary-light text-primary'
              )}
            >
              <div className="flex items-center gap-2.5">
                <FeedbackIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-medium">{feedback.message}</span>
              </div>
              <button
                type="button"
                onClick={dismissFeedback}
                aria-label="Dismiss notification"
                className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg hover:bg-black/5"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <AdminProvider>
      <AdminLayoutShell />
    </AdminProvider>
  );
}
