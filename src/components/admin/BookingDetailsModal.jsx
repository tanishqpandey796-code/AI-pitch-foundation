import { Calendar, Clock, CreditCard, CheckCircle2, User, ShieldCheck } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/common';
import { formatBookingStatus, formatPaymentMethod } from '@/utils/statusFormat';
import StatusBadge from './StatusBadge';

export default function BookingDetailsModal({
  booking,
  isOpen,
  onClose,
  onRequestCancel,
}) {
  if (!booking) return null;

  const canCancel = ['PENDING', 'ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'].includes(
    booking.status
  );
  const price = booking.finalPrice ?? booking.estimatedPrice ?? 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${booking.bookingCode} — ${booking.serviceTitle}`}
      description={`${booking.category?.name || 'Service'} • Administrative booking inspection`}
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
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.payment?.status || 'PENDING'} />
            {booking.category?.name && (
              <Badge variant="neutral">{booking.category.name}</Badge>
            )}
          </div>
          <span className="text-base font-bold text-ink">
            Rs. {Number(price).toLocaleString()}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Customer
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink">
              <User className="h-4 w-4 text-primary" aria-hidden="true" />
              {booking.customer?.name || 'Customer'}
            </p>
            {booking.customer?.phone && (
              <p className="mt-0.5 text-xs text-ink-secondary">
                {booking.customer.phone}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-border bg-background p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Assigned Worker
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-secondary" aria-hidden="true" />
              {booking.worker?.name || 'Worker'}
            </p>
            {booking.worker?.phone && (
              <p className="mt-0.5 text-xs text-ink-secondary">
                {booking.worker.phone}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 text-xs sm:grid-cols-3">
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Calendar className="h-4 w-4 text-primary" />
            <span>
              {booking.scheduledDate
                ? new Date(booking.scheduledDate).toLocaleDateString()
                : 'TBD'}
            </span>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Clock className="h-4 w-4 text-secondary" />
            <span>{booking.timeSlot}</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <CreditCard className="h-4 w-4 text-primary" />
            <span>
              {formatPaymentMethod(booking.payment?.method || booking.paymentMethod)}
            </span>
          </span>
        </div>

        {(booking.payment?.razorpayPaymentId ||
          booking.payment?.razorpayOrderId ||
          booking.payment?.transactionRef) && (
          <div className="rounded-xl border border-border bg-background px-4 py-3 text-xs text-ink-secondary space-y-1">
            {booking.payment?.razorpayPaymentId && (
              <p>
                Razorpay Payment ID:{' '}
                <span className="font-mono font-medium text-ink">
                  {booking.payment.razorpayPaymentId}
                </span>
              </p>
            )}
            {booking.payment?.razorpayOrderId && (
              <p>
                Razorpay Order ID:{' '}
                <span className="font-mono text-ink">
                  {booking.payment.razorpayOrderId}
                </span>
              </p>
            )}
            {booking.payment?.transactionRef && (
              <p>
                Receipt / Ref:{' '}
                <span className="font-mono font-medium text-ink">
                  {booking.payment.transactionRef}
                </span>
              </p>
            )}
          </div>
        )}

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Service Address
          </p>
          <p className="mt-1 text-sm text-ink">{booking.serviceAddress}</p>
        </div>

        {booking.description && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Job Description
            </p>
            <p className="mt-1 text-sm text-ink">{booking.description}</p>
          </div>
        )}

        {(booking.cancellationReason || booking.rejectionReason) && (
          <div className="rounded-xl border border-error/25 bg-error-light p-3 text-xs text-error">
            <strong>
              {booking.rejectionReason ? 'Rejection Reason: ' : 'Cancellation Reason: '}
            </strong>
            {booking.rejectionReason || booking.cancellationReason}
          </div>
        )}

        {Array.isArray(booking.statusHistory) && booking.statusHistory.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Status History
            </p>
            <div className="space-y-2">
              {booking.statusHistory.map((item, idx) => (
                <div
                  key={`${item.status}-${idx}`}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                >
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                    <CheckCircle2 className="h-3.5 w-3.5 text-secondary" />
                    {formatBookingStatus(item.status)}
                    {item.reason ? ` — ${item.reason}` : ''}
                  </span>
                  <span className="text-ink-secondary">
                    {item.changedAt ? new Date(item.changedAt).toLocaleString() : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
