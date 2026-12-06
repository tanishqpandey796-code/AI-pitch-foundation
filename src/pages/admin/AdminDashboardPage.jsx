import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  ShieldCheck,
  Clock,
  ClipboardList,
  Hourglass,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Info,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, PageHeader } from '@/components/common';
import {
  AdminStatCard,
  StatusBadge,
  VerificationModal,
  WorkerDetailsModal,
} from '@/components/admin';
import {
  ADMIN_DEMO_NOTICE,
  BOOKING_TRENDS_DATA,
  CUSTOMER_GROWTH_DATA,
  WORKER_REGISTRATION_DATA,
} from '@/data/admin/dashboardStats';
import { useAdmin } from '@/context/AdminContext';

/**
 * Reusable compact visual column chart built with Tailwind (zero chart dependencies).
 */
function MiniBarChart({ data, valueKey, secondaryKey, barClass = 'bg-primary' }) {
  const maxValue = Math.max(
    1,
    ...data.map((d) => Number(d[valueKey]) || 0)
  );

  return (
    <div className="flex h-40 items-end gap-2.5 pt-4">
      {data.map((item) => {
        const val = Number(item[valueKey]) || 0;
        const heightPct = Math.max(8, Math.round((val / maxValue) * 100));
        const secVal = secondaryKey ? Number(item[secondaryKey]) || 0 : null;
        const secPct =
          secVal !== null
            ? Math.max(6, Math.round((secVal / maxValue) * 100))
            : null;

        return (
          <div
            key={item.label}
            className="flex flex-1 flex-col items-center gap-1.5"
          >
            <span className="text-[11px] font-semibold text-ink">{val}</span>
            <div className="flex h-24 w-full items-end justify-center gap-1 rounded-md bg-background/60 px-1 pt-1">
              <div
                className={`w-full max-w-[18px] rounded-t ${barClass} transition-all`}
                style={{ height: `${heightPct}%` }}
                title={`${item.label}: ${val}`}
              />
              {secPct !== null && (
                <div
                  className="w-full max-w-[18px] rounded-t bg-secondary transition-all"
                  style={{ height: `${secPct}%` }}
                  title={`${item.label} completed: ${secVal}`}
                />
              )}
            </div>
            <span className="text-[11px] font-medium text-ink-secondary">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Admin Analytics Dashboard (/admin/dashboard).
 */
export default function AdminDashboardPage() {
  const {
    dashboardMetrics,
    bookings,
    workers,
    categories,
    approveWorker,
    rejectWorker,
    requestWorkerDocuments,
    suspendWorker,
    reactivateWorker,
  } = useAdmin();

  const [selectedWorker, setSelectedWorker] = useState(null);
  const [verificationAction, setVerificationAction] = useState(null);

  const pendingWorkers = useMemo(
    () => workers.filter((w) => w.verificationStatus === 'Pending Verification'),
    [workers]
  );

  const recentBookings = useMemo(() => bookings.slice(0, 5), [bookings]);
  const recentWorkers = useMemo(() => workers.slice(0, 5), [workers]);

  const categoryDistribution = useMemo(() => {
    const top = [...categories]
      .sort((a, b) => b.workersCount - a.workersCount)
      .slice(0, 6);
    const maxWorkers = Math.max(1, ...top.map((c) => c.workersCount));
    return top.map((c) => ({
      ...c,
      pct: Math.round((c.workersCount / maxWorkers) * 100),
    }));
  }, [categories]);

  const statusDistribution = useMemo(() => {
    const statuses = [
      'Pending',
      'Accepted',
      'Confirmed',
      'In Progress',
      'Completed',
      'Cancelled',
    ];
    const total = Math.max(1, bookings.length);
    return statuses.map((status) => {
      const count = bookings.filter((b) => b.bookingStatus === status).length;
      return {
        status,
        count,
        pct: Math.round((count / total) * 100),
      };
    });
  }, [bookings]);

  const handleVerificationSubmit = (workerId, actionType, note) => {
    if (actionType === 'approve') approveWorker(workerId, note);
    if (actionType === 'reject') rejectWorker(workerId, note);
    if (actionType === 'docs') requestWorkerDocuments(workerId, note);
    if (actionType === 'suspend') suspendWorker(workerId, note);
    if (actionType === 'reactivate') reactivateWorker(workerId, note);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Analytics Dashboard"
        description="Operational oversight across customers, verified workers, bookings, and platform categories."
        badge={<Badge variant="neutral">Demo Mode</Badge>}
      />

      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary-light px-4 py-3 text-xs text-primary"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{ADMIN_DEMO_NOTICE}</span>
      </div>

      {/* 8 Required KPI Statistics Cards */}
      <section aria-label="Platform statistics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard
            label="Total Customers"
            value={dashboardMetrics.totalCustomers}
            subtext="Registered demo accounts"
            icon={Users}
            tone="primary"
          />
          <AdminStatCard
            label="Total Workers"
            value={dashboardMetrics.totalWorkers}
            subtext="Independent professionals"
            icon={UserCheck}
            tone="secondary"
          />
          <AdminStatCard
            label="Verified Workers"
            value={dashboardMetrics.verifiedWorkers}
            subtext="Approved for direct booking"
            icon={ShieldCheck}
            tone="success"
          />
          <AdminStatCard
            label="Pending Verifications"
            value={dashboardMetrics.pendingVerifications}
            subtext="Awaiting admin review"
            icon={Clock}
            tone="primary"
          />
          <AdminStatCard
            label="Total Bookings"
            value={dashboardMetrics.totalBookings}
            subtext="Across all categories"
            icon={ClipboardList}
            tone="primary"
          />
          <AdminStatCard
            label="Pending Bookings"
            value={dashboardMetrics.pendingBookings}
            subtext="Awaiting worker response"
            icon={Hourglass}
            tone="secondary"
          />
          <AdminStatCard
            label="Completed Bookings"
            value={dashboardMetrics.completedBookings}
            subtext="Fulfilled service visits"
            icon={CheckCircle2}
            tone="success"
          />
          <AdminStatCard
            label="Cancelled Bookings"
            value={dashboardMetrics.cancelledBookings}
            subtext="With recorded reasons"
            icon={XCircle}
            tone="error"
          />
        </div>
      </section>

      {/* Analytics Charts */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader
            title="Booking Trends"
            subtitle="Total (navy) vs. completed (teal) — demo"
            action={<Badge variant="neutral">6 Months</Badge>}
          />
          <MiniBarChart
            data={BOOKING_TRENDS_DATA}
            valueKey="total"
            secondaryKey="completed"
            barClass="bg-primary"
          />
        </Card>

        <Card>
          <CardHeader
            title="Customer Growth"
            subtitle="Cumulative demo registrations"
            action={<Badge variant="primary">Demo</Badge>}
          />
          <MiniBarChart
            data={CUSTOMER_GROWTH_DATA}
            valueKey="count"
            barClass="bg-primary"
          />
        </Card>

        <Card>
          <CardHeader
            title="Worker Registrations"
            subtitle="Monthly onboarded professionals (demo)"
            action={<Badge variant="secondary">Demo</Badge>}
          />
          <MiniBarChart
            data={WORKER_REGISTRATION_DATA}
            valueKey="count"
            barClass="bg-secondary"
          />
        </Card>
      </section>

      {/* Distributions */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Service Category Distribution"
            subtitle="Registered workers across top categories (demo)"
            action={
              <Button
                as={Link}
                to="/admin/categories"
                variant="ghost"
                size="sm"
                rightIcon={ArrowRight}
              >
                Categories
              </Button>
            }
          />
          <div className="space-y-3">
            {categoryDistribution.map((cat) => (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{cat.name}</span>
                  <span className="text-ink-secondary">
                    {cat.workersCount} workers
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${cat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Booking Status Distribution"
            subtitle="Live breakdown across current local bookings"
            action={
              <Button
                as={Link}
                to="/admin/bookings"
                variant="ghost"
                size="sm"
                rightIcon={ArrowRight}
              >
                All Bookings
              </Button>
            }
          />
          <div className="space-y-3">
            {statusDistribution.map((item) => (
              <div key={item.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <StatusBadge status={item.status} />
                  <span className="font-medium text-ink">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full rounded-full bg-secondary transition-all"
                    style={{ width: `${Math.max(item.pct, item.count > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Operational Lists */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader
            title="Pending Verification Requests"
            subtitle="Workers awaiting approval."
            action={
              <Button
                as={Link}
                to="/admin/workers"
                variant="ghost"
                size="sm"
                rightIcon={ArrowRight}
              >
                Queue
              </Button>
            }
          />
          {pendingWorkers.length === 0 ? (
            <p className="py-6 text-center text-xs text-ink-secondary">
              No pending worker verifications.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {pendingWorkers.map((worker) => (
                <div
                  key={worker.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {worker.name}
                    </p>
                    <p className="truncate text-xs text-ink-secondary">
                      {worker.profession} &middot; {worker.serviceLocation}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedWorker(worker)}
                  >
                    Review
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Recent Worker Registrations"
            subtitle="Latest onboarded professionals."
            action={
              <Button
                as={Link}
                to="/admin/workers"
                variant="ghost"
                size="sm"
                rightIcon={ArrowRight}
              >
                Directory
              </Button>
            }
          />
          <div className="divide-y divide-border">
            {recentWorkers.map((worker) => (
              <div
                key={worker.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {worker.name}
                  </p>
                  <p className="truncate text-xs text-ink-secondary">
                    {worker.profession} &middot; {worker.joinedDate}
                  </p>
                </div>
                <StatusBadge status={worker.verificationStatus} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent Booking Activity"
            subtitle="Latest platform service bookings."
            action={
              <Button
                as={Link}
                to="/admin/bookings"
                variant="ghost"
                size="sm"
                rightIcon={ArrowRight}
              >
                All
              </Button>
            }
          />
          <div className="divide-y divide-border">
            {recentBookings.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {booking.id} &middot; {booking.serviceTitle}
                  </p>
                  <p className="truncate text-xs text-ink-secondary">
                    {booking.customerName} &rarr; {booking.workerName}
                  </p>
                </div>
                <StatusBadge status={booking.bookingStatus} />
              </div>
            ))}
          </div>
        </Card>
      </section>

      <WorkerDetailsModal
        worker={selectedWorker}
        isOpen={Boolean(selectedWorker)}
        onClose={() => setSelectedWorker(null)}
        onOpenVerificationAction={(worker, actionType) =>
          setVerificationAction({ worker, actionType })
        }
      />

      <VerificationModal
        isOpen={Boolean(verificationAction)}
        onClose={() => setVerificationAction(null)}
        worker={verificationAction?.worker}
        actionType={verificationAction?.actionType}
        onSubmit={handleVerificationSubmit}
      />
    </div>
  );
}
