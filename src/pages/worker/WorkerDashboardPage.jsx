import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  Inbox,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  DollarSign,
  ArrowRight,
  Briefcase,
  UserCheck,
  TrendingUp,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader } from '@/components/common';
import {
  AvailabilityToggle,
  BookingDetailModal,
  BookingStatusBadge,
  EmptyState,
  RejectionModal,
  WorkerStatCard,
} from '@/components/worker';
import { useWorker } from '@/context/WorkerContext';

/**
 * Worker Dashboard: welcome banner, verification status, availability toggle,
 * KPI summary cards, demo earnings summary, recent requests, upcoming appointments,
 * and quick actions.
 */
export default function WorkerDashboardPage() {
  const {
    profile,
    stats,
    earnings,
    requests,
    bookings,
    isAvailable,
    toggleAvailability,
    acceptRequest,
    rejectRequest,
    transitionBookingStatus,
  } = useWorker();

  const [detailItem, setDetailItem] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const recentRequests = useMemo(() => requests.slice(0, 3), [requests]);
  const upcomingAppointments = useMemo(
    () =>
      bookings
        .filter((b) =>
          ['Confirmed', 'Upcoming', 'In Progress'].includes(b.status)
        )
        .slice(0, 4),
    [bookings]
  );

  return (
    <div className="space-y-6">
      {/* Welcome & Availability Banner */}
      <Card>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <img
              src={profile.photo}
              alt={profile.fullName}
              className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover sm:h-16 sm:w-16"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success" className="gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {profile.verification.identityStatus}
                </Badge>
                <Badge variant="neutral">{profile.profession}</Badge>
              </div>
              <h1 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Welcome back, {profile.fullName}
              </h1>
              <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
                {isAvailable
                  ? 'You are Online and visible to customers for new direct booking requests (demo).'
                  : 'You are Offline. Unavailable workers do not receive new booking requests (demo).'}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 rounded-xl border border-border bg-background p-3.5 sm:flex-row sm:items-center lg:shrink-0">
            <div className="text-xs">
              <span className="block font-semibold text-ink">
                Booking Availability
              </span>
              <span className="text-ink-secondary">
                {isAvailable ? 'Accepting new requests' : 'Requests paused'}
              </span>
            </div>
            <AvailabilityToggle
              isAvailable={isAvailable}
              onToggle={toggleAvailability}
            />
          </div>
        </div>
      </Card>

      {/* KPI Cards */}
      <section aria-label="Worker booking statistics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <WorkerStatCard
            label="Total Bookings"
            value={stats.totalBookings}
            subtext={`${stats.confirmedJobs} confirmed active`}
            icon={ClipboardList}
            tone="primary"
          />
          <WorkerStatCard
            label="Pending Requests"
            value={stats.pendingRequests}
            subtext="Awaiting your response"
            icon={Inbox}
            tone="secondary"
          />
          <WorkerStatCard
            label="Upcoming Jobs"
            value={stats.upcomingJobs}
            subtext={`${stats.inProgressJobs} currently in progress`}
            icon={CalendarClock}
            tone="primary"
          />
          <WorkerStatCard
            label="Completed Jobs"
            value={stats.completedJobs}
            subtext="Fulfilled direct services"
            icon={CheckCircle2}
            tone="success"
          />
        </div>
      </section>

      {/* Earnings Summary & Quick Actions */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Earnings Summary"
            subtitle={earnings.disclaimer}
            action={<Badge variant="neutral">Demo Data</Badge>}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-background/70 p-4">
              <div className="flex items-center justify-between text-xs text-ink-secondary">
                <span>This Week</span>
                <DollarSign className="h-4 w-4 text-secondary" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-ink">
                ${earnings.thisWeek}
              </p>
              <p className="mt-1 text-xs text-success">Mock weekly total</p>
            </div>

            <div className="rounded-xl border border-border bg-background/70 p-4">
              <div className="flex items-center justify-between text-xs text-ink-secondary">
                <span>This Month</span>
                <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-ink">
                ${earnings.thisMonth}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                Avg ${earnings.avgJobValue}/job
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background/70 p-4">
              <div className="flex items-center justify-between text-xs text-ink-secondary">
                <span>All-Time Demo</span>
                <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-ink">
                ${earnings.totalCompletedDemo.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                Direct earnings preview
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Quick Actions"
            subtitle="Jump directly to key workflows."
          />
          <div className="space-y-2.5">
            <Button
              as={Link}
              to="/worker/requests"
              variant="primary"
              fullWidth
              leftIcon={Inbox}
              rightIcon={ArrowRight}
              className="justify-between"
            >
              Review Requests ({stats.pendingRequests})
            </Button>
            <Button
              as={Link}
              to="/worker/bookings"
              variant="outline"
              fullWidth
              leftIcon={CalendarClock}
              rightIcon={ArrowRight}
              className="justify-between"
            >
              Manage Bookings
            </Button>
            <Button
              as={Link}
              to="/worker/services"
              variant="outline"
              fullWidth
              leftIcon={Briefcase}
              rightIcon={ArrowRight}
              className="justify-between"
            >
              Update My Services
            </Button>
            <Button
              as={Link}
              to="/worker/profile"
              variant="outline"
              fullWidth
              leftIcon={UserCheck}
              rightIcon={ArrowRight}
              className="justify-between"
            >
              Edit Worker Profile
            </Button>
          </div>
        </Card>
      </section>

      {/* Recent Booking Requests & Upcoming Appointments */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent Booking Requests"
            subtitle="Accept or decline new direct customer requests."
            action={
              <Button
                as={Link}
                to="/worker/requests"
                variant="ghost"
                size="sm"
                rightIcon={ArrowRight}
              >
                View All
              </Button>
            }
          />

          {recentRequests.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No pending requests"
              description="All incoming requests have been processed."
            />
          ) : (
            <div className="divide-y divide-border">
              {recentRequests.map((req) => (
                <div key={req.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-primary">
                          {req.id}
                        </span>
                        <BookingStatusBadge status={req.status} />
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-ink">
                        {req.serviceTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        {req.customerName} (Demo) &middot; {req.requestedDate} (
                        {req.requestedTime})
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-ink">
                      ${req.estimatedPrice}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => acceptRequest(req.id)}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDetailItem(req)}
                    >
                      Details
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-error hover:bg-error-light hover:text-error"
                      onClick={() => setRejectTarget(req)}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Upcoming Appointments"
            subtitle="Active confirmed, upcoming, and in-progress bookings."
            action={
              <Button
                as={Link}
                to="/worker/bookings"
                variant="ghost"
                size="sm"
                rightIcon={ArrowRight}
              >
                All Bookings
              </Button>
            }
          />

          {upcomingAppointments.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No upcoming appointments"
              description="Accepted booking requests will appear here."
            />
          ) : (
            <div className="divide-y divide-border">
              {upcomingAppointments.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-primary">
                        {booking.id}
                      </span>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-ink">
                      {booking.serviceTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {booking.customerName} (Demo) &middot; {booking.date} (
                      {booking.timeSlot})
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-bold text-ink">
                      ${booking.estimatedPrice}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDetailItem(booking)}
                    >
                      View
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      <BookingDetailModal
        item={detailItem}
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        onAcceptRequest={acceptRequest}
        onRejectRequest={setRejectTarget}
        onMarkInProgress={(id) => transitionBookingStatus(id, 'In Progress')}
        onMarkCompleted={(id) => transitionBookingStatus(id, 'Completed')}
        onCancelBooking={setCancelTarget}
      />

      <RejectionModal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        target={rejectTarget}
        mode="reject"
        onConfirm={rejectRequest}
      />

      <RejectionModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        target={cancelTarget}
        mode="cancel"
        onConfirm={(id, reason) =>
          transitionBookingStatus(id, 'Cancelled', reason)
        }
      />
    </div>
  );
}
