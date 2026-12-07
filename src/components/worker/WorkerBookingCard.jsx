import { Calendar, Clock, CreditCard, Eye, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card } from '@/components/common';
import { VALID_BOOKING_TRANSITIONS } from '@/context/WorkerContext';
import {
  formatPaymentMethod,
  formatPaymentStatus,
  PAYMENT_STATUS_BADGE_VARIANT,
} from '@/utils/statusFormat';
import BookingStatusBadge from './BookingStatusBadge';
import CustomerInfoCard from './CustomerInfoCard';

export default function WorkerBookingCard({
  booking,
  onViewDetails,
  onMarkInProgress,
  onMarkCompleted,
  onMarkCashCollected,
  onCancel,
  busy = false,
}) {
  const allowedNext = VALID_BOOKING_TRANSITIONS[booking.status] || [];
  const canStart = allowedNext.includes('IN_PROGRESS');
  const canComplete = allowedNext.includes('COMPLETED');
  const canCancel = allowedNext.includes('CANCELLED');
  const paymentStatus = booking.payment?.status || 'PENDING';
  const paymentMethod = booking.payment?.method || booking.paymentMethod || 'CASH';
  const isRazorpay =
    booking.payment?.provider === 'razorpay' || paymentMethod === 'RAZORPAY';
  const isSettled = ['CAPTURED', 'RECORDED', 'REFUNDED'].includes(paymentStatus);
  const canCollectCash =
    booking.status === 'COMPLETED' &&
    Boolean(booking.payment?._id) &&
    !isRazorpay &&
    !isSettled;

  const displayPrice = booking.finalPrice ?? booking.estimatedPrice ?? 0;
  const dateLabel = booking.scheduledDate
    ? new Date(booking.scheduledDate).toLocaleDateString()
    : 'TBD';

  return (
    <Card className="transition-shadow hover:shadow-elevated">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-wide text-primary">
              {booking.bookingCode}
            </span>
            <BookingStatusBadge status={booking.status} />
            <Badge variant={PAYMENT_STATUS_BADGE_VARIANT[paymentStatus] || 'neutral'}>
              {formatPaymentStatus(paymentStatus)}
            </Badge>
            <Badge variant="neutral">{formatPaymentMethod(paymentMethod)}</Badge>
            {booking.category?.name && (
              <Badge variant="neutral">{booking.category.name}</Badge>
            )}
          </div>

          <div>
            <h2 className="text-base font-semibold text-ink">
              {booking.serviceTitle}
            </h2>
            {booking.description && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                {booking.description}
              </p>
            )}
          </div>

          <CustomerInfoCard
            name={booking.customer?.name || 'Customer'}
            photo={booking.customer?.avatarUrl}
            address={booking.serviceAddress}
            phone={booking.customer?.phone}
          />

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {dateLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              {booking.timeSlot}
            </span>
          </div>

          {booking.status === 'ACCEPTED' && (
            <p className="rounded-lg border border-secondary/30 bg-teal-50 px-3 py-2 text-xs text-[#0F766E]">
              Waiting for customer confirmation before starting the job.
            </p>
          )}

          {(booking.cancellationReason || booking.rejectionReason) && (
            <p className="rounded-lg border border-error/20 bg-error-light px-3 py-2 text-xs text-error">
              {booking.rejectionReason ? 'Rejection reason: ' : 'Cancellation reason: '}
              {booking.rejectionReason || booking.cancellationReason}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-3 border-t border-border pt-4 lg:items-end lg:border-t-0 lg:pt-0">
          <div className="flex items-baseline justify-between lg:block lg:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              {booking.finalPrice != null ? 'Final Price' : 'Estimated Price'}
            </p>
            <p className="text-xl font-bold text-ink">
              Rs. {Number(displayPrice).toLocaleString()}
            </p>
            {(booking.payment?.razorpayPaymentId || booking.payment?.transactionRef) && (
              <p className="mt-0.5 text-[11px] font-mono text-ink-secondary">
                Ref: {booking.payment?.razorpayPaymentId || booking.payment?.transactionRef}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={Eye}
              onClick={() => onViewDetails?.(booking)}
            >
              Details
            </Button>

            {booking.status !== 'PENDING' && booking.status !== 'REJECTED' && (
              <Button
                as={Link}
                to={`/worker/messages?bookingId=${booking._id}`}
                variant="outline"
                size="sm"
                leftIcon={MessageSquare}
              >
                Chat
              </Button>
            )}

            {canStart && (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => onMarkInProgress?.(booking._id)}
              >
                {busy ? 'Starting...' : 'Start Job'}
              </Button>
            )}

            {canComplete && (
              <Button
                variant="primary"
                size="sm"
                disabled={busy}
                onClick={() => onMarkCompleted?.(booking._id)}
              >
                {busy ? 'Completing...' : 'Mark Completed'}
              </Button>
            )}

            {canCollectCash && (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                leftIcon={CreditCard}
                onClick={() => onMarkCashCollected?.(booking)}
              >
                {busy ? 'Saving...' : 'Mark Cash Collected'}
              </Button>
            )}

            {canCancel && (
              <Button
                variant="ghost"
                size="sm"
                disabled={busy}
                className="text-error hover:bg-error-light hover:text-error"
                onClick={() => onCancel?.(booking)}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
