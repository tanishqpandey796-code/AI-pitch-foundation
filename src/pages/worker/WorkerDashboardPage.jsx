import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  Inbox,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Wallet,
  ArrowRight,
  Briefcase,
  UserCheck,
  Star,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, LoadingSpinner } from '@/components/common';
import {
  AvailabilityToggle,
  BookingDetailModal,
  BookingRequestCard,
  BookingStatusBadge,
  EmptyState,
  RejectionModal,
  WorkerStatCard,
} from '@/components/worker';
import { useWorker } from '@/context/WorkerContext';
import { formatVerificationStatus } from '@/utils/statusFormat';

export default function WorkerDashboardPage() {
  const {
    profile,
    stats,
    earnings,
    requests,
    bookings,
    isAvailable,
    loading,
    toggleAvailability,
    acceptRequest,
    rejectRequest,
    transitionBookingStatus,
  } = useWorker();

  const [detailItem, setDetailItem] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [busyId, setBusyId] = useState('');

  const recentRequests = useMemo(() => requests.slice(0, 3), [requests]);
  const upcomingAppointments = useMemo(
    () =>
      bookings
        .filter((b) => ['ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status))
        .slice(0, 4),
    [bookings]
  );

  if (loading && !profile) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading your worker dashboard..." />
      </div>
    );
  }

  const workerName = profile?.user?.name || 'Professional';
  const verificationStatus = profile?.verificationStatus || 'pending';
  const isVerified = verificationStatus === 'verified';

  const handleAccept = async (id) => {
    setBusyId(id);
    try {
      await acceptRequest(id);
    } finally {
      setBusyId('');
    }
  };

  const handleTransition = async (id, nextStatus, extra) => {
    setBusyId(id);
    try {
      await transitionBookingStatus(id, nextStatus, extra);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Verification Banner */}
      <Card className="bg-gradient-to-br from-[#173B68] via-[#1C477D] to-[#0F766E] text-white border-0">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={isVerified ? 'success' : 'secondary'}
                className="bg-white/15 text-white border-white/20"
              >
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                {formatVerificationStatus(verificationStatus)}
              </Badge>
              {profile?.locationLabel && (
                <span className="text-xs text-slate-200">{profile.locationLabel}</span>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {workerName}
            </h1>
            <p className="text-sm text-slate-100/90">
              {profile?.profession || 'Service Specialist'} &middot; Rating{' '}
              {Number(stats.rating || 0).toFixed(1)} ({stats.reviewsCount} reviews)
            </p>
            {verificationStatus !== 'verified' && (
              <p className="mt-1 rounded-lg bg-white/10 px-3 py-2 text-xs text-amber-100">
                Your verification status is currently{' '}
                <strong>{formatVerificationStatus(verificationStatus)}</strong>.{' '}
                {profile?.verificationReason
                  ? `Admin note: ${profile.verificationReason}`
                  : 'Verified professionals appear in customer search results.'}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <AvailabilityToggle
              isAvailable={isAvailable}
              disabled={!profile}
              onToggle={toggleAvailability}
            />
            <Link to="/worker/profile">
              <Button
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                Edit Profile
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <WorkerStatCard
          label="Pending Requests"
          value={stats.pendingRequests}
          helper="Awaiting your response"
          icon={Inbox}
          variant="primary"
        />
        <WorkerStatCard
          label="Active Bookings"
          value={stats.activeBookings}
          helper={`${stats.confirmedBookings} confirmed`}
          icon={CalendarClock}
          variant="secondary"
        />
        <WorkerStatCard
          label="Completed Jobs"
          value={stats.completedBookings}
          helper={`Average Rs. ${earnings.averageJobValue.toLocaleString()}`}
          icon={CheckCircle2}
          variant="success"
        />
        <WorkerStatCard
          label="Earned Total"
          value={`Rs. ${earnings.totalEarned.toLocaleString()}`}
          helper={`Rs. ${earnings.pendingValue.toLocaleString()} upcoming`}
          icon={Wallet}
          variant="primary"
        />
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Incoming Booking Requests</h2>
            <Link
              to="/worker/requests"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-secondary"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No pending booking requests"
              description="New customer booking requests assigned to you will appear here."
            />
          ) : (
            <div className="space-y-4">
              {recentRequests.map((req) => (
                <BookingRequestCard
                  key={req._id}
                  request={req}
                  busy={busyId === req._id}
                  onAccept={handleAccept}
                  onReject={(r) => setRejectTarget(r)}
                  onViewDetails={(r) => setDetailItem(r)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Upcoming Schedule</h2>
            <Link
              to="/worker/bookings"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-secondary"
            >
              Manage
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {upcomingAppointments.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No upcoming bookings"
              description="Accepted and confirmed bookings will appear in your schedule."
            />
          ) : (
            <div className="space-y-3">
              {upcomingAppointments.map((booking) => (
                <Card key={booking._id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-primary">
                        {booking.bookingCode}
                      </span>
                      <h3 className="text-sm font-semibold text-ink">
                        {booking.serviceTitle}
                      </h3>
                    </div>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                  <p className="text-xs text-ink-secondary">
                    {booking.customer?.name || 'Customer'} &middot;{' '}
                    {booking.scheduledDate
                      ? new Date(booking.scheduledDate).toLocaleDateString()
                      : 'TBD'}{' '}
                    ({booking.timeSlot})
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-bold text-ink">
                      Rs. {Number(booking.finalPrice ?? booking.estimatedPrice ?? 0).toLocaleString()}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDetailItem(booking)}
                    >
                      Inspect
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Quick Links Card */}
          <Card className="space-y-3">
            <CardHeader title="Quick Portal Shortcuts" />
            <div className="grid grid-cols-1 gap-2">
              <Link to="/worker/services">
                <Button variant="outline" fullWidth leftIcon={Briefcase}>
                  Update Services & Rates
                </Button>
              </Link>
              <Link to="/worker/profile">
                <Button variant="outline" fullWidth leftIcon={UserCheck}>
                  Update Bio, Areas & Skills
                </Button>
              </Link>
              <div className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  Customer Rating
                </span>
                <strong className="text-ink">
                  {Number(stats.rating || 0).toFixed(1)} / 5 ({stats.reviewsCount})
                </strong>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <BookingDetailModal
        item={detailItem}
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        onAcceptRequest={handleAccept}
        onRejectRequest={(r) => setRejectTarget(r)}
        onMarkInProgress={(id) => handleTransition(id, 'IN_PROGRESS')}
        onMarkCompleted={(id) => handleTransition(id, 'COMPLETED')}
        onCancelBooking={(b) => setCancelTarget(b)}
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
        onConfirm={(id, reason) => handleTransition(id, 'CANCELLED', reason)}
      />
    </div>
  );
}
