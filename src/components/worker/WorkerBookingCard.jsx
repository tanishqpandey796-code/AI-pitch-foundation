import { Calendar, Clock, Eye } from 'lucide-react';
import { Badge, Button, Card } from '@/components/common';
import { VALID_BOOKING_TRANSITIONS } from '@/context/WorkerContext';
import BookingStatusBadge from './BookingStatusBadge';
import CustomerInfoCard from './CustomerInfoCard';

/**
 * Active/past worker booking card displaying customer info, schedule, price,
 * status badge, and valid state-transition actions.
 */
export default function WorkerBookingCard({
  booking,
  onViewDetails,
  onMarkInProgress,
  onMarkCompleted,
  onCancel,
}) {
  const allowedNext = VALID_BOOKING_TRANSITIONS[booking.status] || [];
  const canStart = allowedNext.includes('In Progress');
  const canComplete = allowedNext.includes('Completed');
  const canCancel = allowedNext.includes('Cancelled');

  const displayPrice = booking.finalPrice ?? booking.estimatedPrice;

  return (
    <Card className="transition-shadow hover:shadow-elevated">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-wide text-primary">
              {booking.id}
            </span>
            <BookingStatusBadge status={booking.status} />
            <Badge variant="neutral">{booking.serviceCategory}</Badge>
          </div>

          <div>
            <h2 className="text-base font-semibold text-ink">
              {booking.serviceTitle}
            </h2>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
              {booking.description}
            </p>
          </div>

          <CustomerInfoCard
            name={booking.customerName}
            photo={booking.customerPhoto}
            location={booking.customerLocation}
            address={booking.address}
            phoneMask={booking.customerPhoneMask}
          />

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {booking.date}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              {booking.timeSlot}
            </span>
          </div>

          {booking.status === 'Cancelled' && booking.cancellationReason && (
            <p className="rounded-lg border border-error/20 bg-error-light px-3 py-2 text-xs text-error">
              Cancellation reason: {booking.cancellationReason}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-3 border-t border-border pt-4 lg:items-end lg:border-t-0 lg:pt-0">
          <div className="flex items-baseline justify-between lg:block lg:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              {booking.finalPrice ? 'Final Price' : 'Estimated Price'}
            </p>
            <p className="text-xl font-bold text-ink">${displayPrice}</p>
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

            {canStart && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onMarkInProgress?.(booking.id)}
              >
                Mark as In Progress
              </Button>
            )}

            {canComplete && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onMarkCompleted?.(booking.id)}
              >
                Mark as Completed
              </Button>
            )}

            {canCancel && (
              <Button
                variant="ghost"
                size="sm"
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
