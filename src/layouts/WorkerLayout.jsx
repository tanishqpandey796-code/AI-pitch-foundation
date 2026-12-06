import { Link, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  CalendarClock,
  MessageSquare,
  Briefcase,
  UserCheck,
  Home,
  CheckCircle2,
  Info,
  AlertCircle,
  X,
  RefreshCw,
} from 'lucide-react';
import { Sidebar, TopNav, ResponsiveNav, Button } from '@/components/common';
import {
  AvailabilityToggle,
  WorkerNotificationMenu,
  WorkerProfileMenu,
  WorkerMobileBottomNav,
} from '@/components/worker';
import { WorkerProvider, useWorker } from '@/context/WorkerContext';
import { useSocket } from '@/context/SocketContext';
import { useDisclosure } from '@/hooks/useDisclosure';
import { cn } from '@/utils/cn';

function buildWorkerNavItems(unreadMessageCount) {
  return [
    { to: '/worker/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/worker/requests', label: 'Booking Requests', icon: Inbox },
    { to: '/worker/bookings', label: 'My Bookings', icon: CalendarClock },
    {
      to: '/worker/messages',
      label: 'Messages',
      icon: MessageSquare,
      badge: unreadMessageCount,
    },
    { to: '/worker/services', label: 'My Services', icon: Briefcase },
    { to: '/worker/profile', label: 'My Profile', icon: UserCheck },
  ];
}

function WorkerLayoutShell() {
  const mobileMenu = useDisclosure(false);
  const { unreadMessageCount } = useSocket();
  const navItems = buildWorkerNavItems(unreadMessageCount);
  const {
    profile,
    isAvailable,
    toggleAvailability,
    feedback,
    dismissFeedback,
    error,
    reloadWorkerData,
  } = useWorker();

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
      <AvailabilityToggle
        isAvailable={isAvailable}
        disabled={!profile}
        onToggle={toggleAvailability}
        compact
      />
      <WorkerNotificationMenu />
      <WorkerProfileMenu />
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
        portalName="Worker"
        badgeVariant="secondary"
        navItems={navItems}
        footer={sidebarFooter}
      />

      <ResponsiveNav
        isOpen={mobileMenu.isOpen}
        onClose={mobileMenu.close}
        portalName="Worker"
        badgeVariant="secondary"
        navItems={navItems}
        footer={sidebarFooter}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          portalLabel="Worker Portal"
          badgeVariant="secondary"
          currentPortal="worker"
          showPortalSwitcher={false}
          onOpenMobileMenu={mobileMenu.open}
          actions={headerActions}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-8">
          {error && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error/25 bg-error-light px-4 py-3 text-xs sm:text-sm text-error">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-medium">{error}</span>
              </div>
              <Button variant="outline" size="sm" onClick={reloadWorkerData}>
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

      <WorkerMobileBottomNav />
    </div>
  );
}

export default function WorkerLayout() {
  return (
    <WorkerProvider>
      <WorkerLayoutShell />
    </WorkerProvider>
  );
}
