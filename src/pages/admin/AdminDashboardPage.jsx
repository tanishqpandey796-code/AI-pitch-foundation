import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  Clock,
  ClipboardList,
  Hourglass,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  LoadingSpinner,
  PageHeader,
} from '@/components/common';
import {
  AdminStatCard,
  StatusBadge,
  VerificationModal,
  WorkerDetailsModal,
} from '@/components/admin';
import { useAdmin } from '@/context/AdminContext';

export default function AdminDashboardPage() {
  const {
    stats,
    workers,
    bookings,
    categories,
    reports,
    loading,
    moderateWorker,
  } = useAdmin();

  const [detailWorker, setDetailWorker] = useState(null);
  const [modalAction, setModalAction] = useState({ worker: null, type: 'approve' });

  const pendingWorkers = useMemo(
    () =>
      workers.filter(
        (w) =>
          w.verificationStatus === 'pending' ||
          w.verificationStatus === 'documents_requested'
      ),
    [workers]
  );

  const recentBookings = useMemo(() => bookings.slice(0, 5), [bookings]);

  const statusBreakdown = useMemo(() => {
    const counts = [
      { label: 'Pending', count: bookings.filter((b) => b.status === 'PENDING').length, color: 'bg-primary' },
      { label: 'Accepted', count: bookings.filter((b) => b.status === 'ACCEPTED').length, color: 'bg-secondary' },
      { label: 'Confirmed', count: bookings.filter((b) => b.status === 'CONFIRMED').length, color: 'bg-emerald-500' },
      { label: 'In Progress', count: bookings.filter((b) => b.status === 'IN_PROGRESS').length, color: 'bg-teal-600' },
      { label: 'Completed', count: bookings.filter((b) => b.status === 'COMPLETED').length, color: 'bg-slate-600' },
      { label: 'Cancelled / Rejected', count: bookings.filter((b) => b.status === 'CANCELLED' || b.status === 'REJECTED').length, color: 'bg-error' },
    ];
    const maxCount = Math.max(1, ...counts.map((c) => c.count));
    return counts.map((item) => ({
      ...item,
      widthPct: Math.max(4, Math.round((item.count / maxCount) * 100)),
    }));
  }, [bookings]);

  const categoryDistribution = useMemo(() => {
    return categories.slice(0, 6).map((cat) => {
      const count = bookings.filter(
        (b) => (b.category?._id || b.category) === cat._id
      ).length;
      return { id: cat._id, name: cat.name, count, isActive: cat.isActive };
    });
  }, [categories, bookings]);

  if (loading && workers.length === 0 && bookings.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading platform analytics..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Overview"
        description="Live operational telemetry across customers, verified professionals, bookings, and reports."
        badge={<Badge variant="primary">Live MongoDB Data</Badge>}
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Total Customers"
          value={stats.totalCustomers}
          helper="Registered customer accounts"
          icon={Users}
          variant="primary"
        />
        <AdminStatCard
          label="Verified Workers"
          value={stats.verifiedWorkers}
          helper={`${stats.totalWorkers} total profiles`}
          icon={ShieldCheck}
          variant="secondary"
        />
        <AdminStatCard
          label="Pending Verifications"
          value={stats.pendingVerifications}
          helper="Awaiting review"
          icon={Clock}
          variant="primary"
        />
        <AdminStatCard
          label="Total Bookings"
          value={stats.totalBookings}
          helper={`Rs. ${stats.completedRevenue.toLocaleString()} completed`}
          icon={ClipboardList}
          variant="secondary"
        />
      </div>

      {/* Operational Health Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Pending Requests"
          value={stats.pendingBookings}
          icon={Hourglass}
          variant="neutral"
        />
        <AdminStatCard
          label="Completed Bookings"
          value={stats.completedBookings}
          icon={CheckCircle2}
          variant="success"
        />
        <AdminStatCard
          label="Cancelled Bookings"
          value={stats.cancelledBookings}
          icon={XCircle}
          variant="error"
        />
        <AdminStatCard
          label="Open Reports"
          value={stats.openReports}
          helper={`${reports.length} total complaints`}
          icon={AlertTriangle}
          variant="error"
        />
      </div>

      {/* Live Distributions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Live Booking Lifecycle Breakdown"
            description="Distribution of recent bookings across workflow states"
          />
          <div className="mt-4 space-y-3">
            {statusBreakdown.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-ink">{item.label}</span>
                  <span className="font-semibold text-ink-secondary">{item.count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-background">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.widthPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Bookings by Service Category"
            description="Live category volume across platform categories"
            action={
              <Link
                to="/admin/categories"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-secondary"
              >
                Manage Categories
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="mt-4 space-y-2.5">
            {categoryDistribution.length === 0 ? (
              <p className="text-xs text-ink-secondary">No service categories configured yet.</p>
            ) : (
              categoryDistribution.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-ink">{cat.name}</span>
                    {!cat.isActive && <Badge variant="neutral">Inactive</Badge>}
                  </div>
                  <span className="font-bold text-primary">{cat.count} bookings</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Pending Verification Queue & Recent Bookings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Worker Verification Queue"
            description="Newly registered specialists awaiting approval"
            action={
              <Link
                to="/admin/workers"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-secondary"
              >
                All Workers
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-4 space-y-3">
            {pendingWorkers.length === 0 ? (
              <p className="rounded-xl bg-background p-4 text-center text-xs text-ink-secondary">
                No workers currently pending verification.
              </p>
            ) : (
              pendingWorkers.slice(0, 5).map((worker) => (
                <div
                  key={worker._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink">
                        {worker.user?.name || 'Worker'}
                      </span>
                      <StatusBadge status={worker.verificationStatus} />
                    </div>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {worker.profession} &middot; {worker.locationLabel || 'Area pending'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDetailWorker(worker)}
                    >
                      Inspect
                    </Button>
                    <Button
                      size="sm"
                      onClick={() =>
                        setModalAction({ worker, type: 'approve' })
                      }
                    >
                      Approve
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent Platform Bookings"
            description="Latest booking activity across all portals"
            action={
              <Link
                to="/admin/bookings"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-secondary"
              >
                All Bookings
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-4 space-y-3">
            {recentBookings.length === 0 ? (
              <p className="rounded-xl bg-background p-4 text-center text-xs text-ink-secondary">
                No platform bookings recorded yet.
              </p>
            ) : (
              recentBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-primary">
                        {booking.bookingCode}
                      </span>
                      <StatusBadge status={booking.status} />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-ink">
                      {booking.serviceTitle}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {booking.customer?.name || 'Customer'} &rarr;{' '}
                      {booking.worker?.name || 'Worker'}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-ink">
                    Rs. {Number(booking.finalPrice ?? booking.estimatedPrice ?? 0).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <WorkerDetailsModal
        worker={detailWorker}
        isOpen={Boolean(detailWorker)}
        onClose={() => setDetailWorker(null)}
        onOpenVerificationAction={(worker, type) =>
          setModalAction({ worker, type })
        }
      />

      <VerificationModal
        isOpen={Boolean(modalAction.worker)}
        onClose={() => setModalAction({ worker: null, type: 'approve' })}
        worker={modalAction.worker}
        actionType={modalAction.type}
        onSubmit={moderateWorker}
      />
    </div>
  );
}
