import { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  CalendarPlus,
  RotateCcw,
  Eye,
  Star,
  CalendarCheck,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Select,
} from '@/components/common';
import { useCustomer } from '@/context/CustomerContext';
import { cn } from '@/utils/cn';

const STATUS_BADGE = {
  Confirmed: 'success',
  'In Progress': 'secondary',
  Pending: 'primary',
  Completed: 'neutral',
  Cancelled: 'error',
};

const FILTER_TABS = [
  { key: 'all', label: 'All Bookings' },
  { key: 'upcoming', label: 'Upcoming & Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const RESCHEDULE_SLOTS = [
  { value: '09:00 AM - 11:00 AM', label: '09:00 AM - 11:00 AM' },
  { value: '11:00 AM - 01:00 PM', label: '11:00 AM - 01:00 PM' },
  { value: '02:00 PM - 04:00 PM', label: '02:00 PM - 04:00 PM' },
  { value: '04:00 PM - 06:00 PM', label: '04:00 PM - 06:00 PM' },
];

/**
 * Customer Bookings page with status filtering, booking details modal,
 * rescheduling, cancellation, completed booking review, and re-booking.
 */
export default function CustomerBookingsPage() {
  const {
    bookings,
    openBookingModal,
    cancelBooking,
    rescheduleBooking,
    submitReview,
  } = useCustomer();

  const [activeTab, setActiveTab] = useState('all');
  const [detailTarget, setDetailTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState(RESCHEDULE_SLOTS[0].value);
  const [rescheduleError, setRescheduleError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const filteredBookings = useMemo(() => {
    if (activeTab === 'upcoming') {
      return bookings.filter((b) =>
        ['Confirmed', 'Pending', 'In Progress'].includes(b.status)
      );
    }
    if (activeTab === 'completed') {
      return bookings.filter((b) => b.status === 'Completed');
    }
    if (activeTab === 'cancelled') {
      return bookings.filter((b) => b.status === 'Cancelled');
    }
    return bookings;
  }, [bookings, activeTab]);

  const openReschedule = (booking) => {
    setRescheduleTarget(booking);
    setRescheduleDate(booking.date);
    setRescheduleSlot(booking.timeSlot);
    setRescheduleError('');
  };

  const handleConfirmReschedule = (event) => {
    event.preventDefault();
    if (!rescheduleTarget) return;
    if (!rescheduleDate) {
      setRescheduleError('Please choose a valid date.');
      return;
    }
    rescheduleBooking(rescheduleTarget.id, rescheduleDate, rescheduleSlot);
    setRescheduleTarget(null);
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    cancelBooking(cancelTarget.id);
    setCancelTarget(null);
  };

  const openReview = (booking) => {
    setReviewTarget(booking);
    setReviewRating(5);
    setReviewComment('');
    setReviewError('');
  };

  const handleReviewSubmit = (event) => {
    event.preventDefault();
    if (!reviewTarget) return;
    if (!reviewComment.trim()) {
      setReviewError('Please add a brief comment about the completed service.');
      return;
    }
    submitReview(reviewTarget.id, {
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        description="Inspect booking details, reschedule time windows, review completed jobs, or book again."
        badge={<Badge variant="primary">{bookings.length} Total</Badge>}
        actions={
          <Button
            variant="primary"
            leftIcon={CalendarPlus}
            onClick={() => openBookingModal()}
          >
            New Booking
          </Button>
        }
      />

      {/* Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter bookings by status"
        className="flex flex-wrap gap-2"
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'min-h-[40px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
              activeTab === tab.key
                ? 'border-primary bg-primary text-white shadow-sm'
                : 'border-border bg-surface text-ink-secondary hover:bg-background hover:text-ink'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Booking Cards List */}
      {filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings in this view"
          description="Book a verified professional directly whenever you need home or local support."
          actionLabel="Book a Service"
          onAction={() => openBookingModal()}
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const isActionable = ['Confirmed', 'Pending'].includes(
              booking.status
            );
            const canReview =
              booking.status === 'Completed' && !booking.review;

            return (
              <Card key={booking.id}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold tracking-wide text-primary">
                        {booking.id}
                      </span>
                      <Badge
                        variant={STATUS_BADGE[booking.status] || 'neutral'}
                        dot
                      >
                        {booking.status}
                      </Badge>
                      <Badge variant="neutral">{booking.category}</Badge>
                    </div>

                    <div>
                      <h2 className="text-base font-semibold text-ink">
                        {booking.serviceTitle}
                      </h2>
                      <p className="mt-0.5 text-sm text-ink-secondary">
                        Professional:{' '}
                        <strong className="font-medium text-ink">
                          {booking.workerName}
                        </strong>{' '}
                        ({booking.workerProfession})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        {booking.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                        {booking.timeSlot}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-ink-secondary" aria-hidden="true" />
                        {booking.address}
                      </span>
                    </div>

                    {booking.notes && (
                      <p className="rounded-lg bg-background px-3 py-2 text-xs text-ink-secondary">
                        Note: {booking.notes}
                      </p>
                    )}

                    {booking.review && (
                      <div className="rounded-lg border border-success/20 bg-success-light/60 px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-ink">
                          <Star
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                          Your Review ({booking.review.rating}/5):
                        </span>{' '}
                        <span className="text-ink-secondary">
                          {booking.review.comment}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-3 border-t border-border pt-4 lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="text-left lg:text-right">
                      <p className="text-[11px] uppercase tracking-wider text-ink-secondary">
                        Starting Estimate
                      </p>
                      <p className="text-lg font-bold text-ink">
                        ${booking.priceEstimate}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={Eye}
                        onClick={() => setDetailTarget(booking)}
                      >
                        Details
                      </Button>

                      {isActionable ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openReschedule(booking)}
                          >
                            Reschedule
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-error hover:bg-error-light hover:text-error"
                            onClick={() => setCancelTarget(booking)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          {canReview && (
                            <Button
                              variant="secondary"
                              size="sm"
                              leftIcon={Star}
                              onClick={() => openReview(booking)}
                            >
                              Leave Review
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={RotateCcw}
                            onClick={() =>
                              openBookingModal({
                                category: booking.category,
                                workerId: booking.workerId,
                                serviceTitle: booking.serviceTitle,
                              })
                            }
                          >
                            Book Again
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Booking Details Modal */}
      <Modal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={
          detailTarget
            ? `${detailTarget.id} — ${detailTarget.serviceTitle}`
            : 'Booking Details'
        }
        description={
          detailTarget
            ? `${detailTarget.category} • Assigned to ${detailTarget.workerName}`
            : ''
        }
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setDetailTarget(null)}>
              Close
            </Button>
            {detailTarget?.status === 'Completed' && !detailTarget?.review && (
              <Button
                variant="secondary"
                leftIcon={Star}
                onClick={() => {
                  const target = detailTarget;
                  setDetailTarget(null);
                  openReview(target);
                }}
              >
                Leave Review
              </Button>
            )}
          </>
        }
      >
        {detailTarget && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant={STATUS_BADGE[detailTarget.status] || 'neutral'}
                dot
              >
                {detailTarget.status}
              </Badge>
              <span className="text-base font-bold text-ink">
                Est. ${detailTarget.priceEstimate}
              </span>
            </div>

            <div className="grid gap-3 rounded-xl border border-border bg-background p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-ink-secondary">Professional</span>
                <p className="mt-0.5 font-semibold text-ink">
                  {detailTarget.workerName}
                </p>
                <p className="text-ink-secondary">
                  {detailTarget.workerProfession}
                </p>
              </div>
              <div>
                <span className="text-ink-secondary">Schedule</span>
                <p className="mt-0.5 font-semibold text-ink">
                  {detailTarget.date}
                </p>
                <p className="text-ink-secondary">{detailTarget.timeSlot}</p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-ink-secondary">Service Address</span>
                <p className="mt-0.5 font-medium text-ink">
                  {detailTarget.address} ({detailTarget.location})
                </p>
              </div>
            </div>

            {detailTarget.notes && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Job Notes
                </p>
                <p className="mt-1 rounded-lg border border-border bg-surface p-3 text-sm text-ink">
                  {detailTarget.notes}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Booking"
        description={
          rescheduleTarget
            ? `Update date and arrival window for ${rescheduleTarget.id}`
            : ''
        }
        size="sm"
      >
        <form onSubmit={handleConfirmReschedule} noValidate className="space-y-4">
          <Input
            label="New Preferred Date"
            type="date"
            value={rescheduleDate}
            error={rescheduleError}
            onChange={(event) => {
              setRescheduleDate(event.target.value);
              if (rescheduleError) setRescheduleError('');
            }}
            required
          />
          <Select
            label="New Arrival Window"
            options={RESCHEDULE_SLOTS}
            value={rescheduleSlot}
            onChange={(event) => setRescheduleSlot(event.target.value)}
            required
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => setRescheduleTarget(null)}
            >
              Keep Current
            </Button>
            <Button type="submit" variant="primary">
              Confirm New Slot
            </Button>
          </div>
        </form>
      </Modal>

      {/* Leave Review Modal (for Completed bookings) */}
      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Review Completed Service"
        description={
          reviewTarget
            ? `${reviewTarget.serviceTitle} with ${reviewTarget.workerName}`
            : ''
        }
        size="sm"
      >
        <form onSubmit={handleReviewSubmit} noValidate className="space-y-4">
          <div>
            <span className="block text-sm font-medium text-ink">
              Rating (1 to 5 Stars)
            </span>
            <div className="mt-2 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border bg-background hover:border-primary/40"
                >
                  <Star
                    className={cn(
                      'h-5 w-5',
                      star <= reviewRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-ink-secondary/40'
                    )}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="ml-1 text-sm font-semibold text-ink">
                {reviewRating}/5
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="review-comment"
              className="text-sm font-medium text-ink"
            >
              Your Feedback
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={reviewComment}
              onChange={(event) => {
                setReviewComment(event.target.value);
                if (reviewError) setReviewError('');
              }}
              placeholder="Share how the service went (punctuality, quality, communication)..."
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {reviewError && (
              <p className="text-xs text-error">{reviewError}</p>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Booking"
        description={
          cancelTarget
            ? `Are you sure you want to cancel ${cancelTarget.id} (${cancelTarget.serviceTitle})?`
            : ''
        }
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>
              Keep Booking
            </Button>
            <Button variant="danger" onClick={handleConfirmCancel}>
              Confirm Cancel
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary">
          This updates the local mock booking status to{' '}
          <strong className="text-ink">Cancelled</strong>. You can re-book the
          same professional at any time.
        </p>
      </Modal>
    </div>
  );
}
