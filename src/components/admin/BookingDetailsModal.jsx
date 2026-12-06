import { Calendar, Clock, CreditCard, CheckCircle2, User, ShieldCheck } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/common';
import { ADMIN_BOOKING_TRANSITIONS } from '@/data/admin/bookings';
import StatusBadge from './StatusBadge';

/**
 * Booking oversight modal showing customer & worker details, demo payment record,
 * timeline, and valid workflow transitions.
 */
export default function BookingDetailsModal({
  booking,
  isOpen,
  onClose,
  onTransition,
  onRequestCancel,
}) {
  if (!booking) return null;

  const allowed = ADMIN_BOOKING_TRANSITIONS[booking.bookingStatus] || [];
  const nextStep = allowed.find((s) => s !== 'Cancelled');
  const canCancel = allowed.includes('Cancelled');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${booking.id} — ${booking.serviceTitle}`}
      description={`${booking.serviceCategory} • Administrative booking inspection`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {canCancel && (
            <Button
              variant="danger"
              onClick={() => {
                onClose();
                onRequestCancel?.(booking);
              }}
            >
              Cancel Booking
            </Button>
          )}
          {nextStep && (
            <Button
              variant="primary"
              onClick={() => {
                onTransition?.(booking.id, nextStep);
                onClose();
              }}
            >
              Advance to {nextStep}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <StatusBadge status={booking.bookingStatus} />
            <Badge variant="neutral">{booking.serviceCategory}</Badge>
          </div>
          <span className="text-base font-bold text-ink">
            ${booking.estimatedPrice}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Customer (Demo)
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink">
              <User className="h-4 w-4 text-primary" aria-hidden="true" />
              {booking.customerName}
            </p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              ID: {booking.customerId}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-background p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Assigned Worker (Demo)
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-secondary" aria-hidden="true" />
              {booking.workerName}
            </p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              ID: {booking.workerId}
            </p>
          </div>
        </div>

        {/* Schedule & Payment Record */}
        <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 text-xs sm:grid-cols-2">
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
            Date: <strong className="text-ink">{booking.bookingDate}</strong>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Clock className="h-4 w-4 text-secondary" aria-hidden="true" />
            Slot: <strong className="text-ink">{booking.timeSlot}</strong>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <CreditCard className="h-4 w-4 text-primary" aria-hidden="true" />
            Method: <strong className="text-ink">{booking.paymentMethod}</strong>
          </span>
          <span className="text-ink-secondary">
            Payment Record:{' '}
            <strong className="text-ink">{booking.paymentStatus}</strong>
          </span>
        </div>

        {booking.cancellationReason && (
          <div className="rounded-lg border border-error/25 bg-error-light px-3.5 py-2.5 text-xs text-error">
            Cancellation Reason: {booking.cancellationReason}
          </div>
        )}

        {/* Timeline */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Booking Status Timeline
          </h4>
          <ol className="mt-3 space-y-3 border-l-2 border-border pl-4">
            {booking.timeline.map((entry, idx) => (
              <li key={`${entry.step}-${idx}`} className="relative">
                <span
                  className="absolute -left-[21px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-surface ring-2 ring-secondary"
                  aria-hidden="true"
                >
                  <CheckCircle2 className="h-3 w-3 text-secondary" />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-ink">
                    {entry.step}
                  </span>
                  <span className="text-[11px] text-ink-secondary">
                    {entry.timestamp}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  {entry.note}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Modal>
  );
}
