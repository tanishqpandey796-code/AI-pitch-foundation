import { Calendar, Clock, CreditCard, CheckCircle2 } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/common';
import { VALID_BOOKING_TRANSITIONS } from '@/context/WorkerContext';
import BookingStatusBadge from './BookingStatusBadge';
import CustomerInfoCard from './CustomerInfoCard';

/**
 * Full detail modal for both pending requests and confirmed/past bookings.
 * Displays customer info, description, payment method (demo), status timeline,
 * and valid action transitions.
 */
export default function BookingDetailModal({
  item,
  isOpen,
  onClose,
  onAcceptRequest,
  onRejectRequest,
  onMarkInProgress,
  onMarkCompleted,
  onCancelBooking,
}) {
  if (!item) return null;

  const isPendingRequest = item.status === 'Pending';
  const allowedNext = VALID_BOOKING_TRANSITIONS[item.status] || [];
  const dateLabel = item.date || item.requestedDate;
  const timeLabel = item.timeSlot || item.requestedTime;
  const priceLabel = item.finalPrice ?? item.estimatedPrice;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${item.id} — ${item.serviceTitle}`}
      description={`${item.serviceCategory} • Demo booking detail view`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>

          {isPendingRequest && (
            <>
              <Button
                variant="danger"
                onClick={() => {
                  onClose();
                  onRejectRequest?.(item);
                }}
              >
                Reject Request
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  onAcceptRequest?.(item.id);
                  onClose();
                }}
              >
                Accept Request
              </Button>
            </>
          )}

          {!isPendingRequest && allowedNext.includes('Cancelled') && (
            <Button
              variant="ghost"
              className="text-error hover:bg-error-light hover:text-error"
              onClick={() => {
                onClose();
                onCancelBooking?.(item);
              }}
            >
              Cancel Booking
            </Button>
          )}

          {!isPendingRequest && allowedNext.includes('In Progress') && (
            <Button
              variant="secondary"
              onClick={() => {
                onMarkInProgress?.(item.id);
                onClose();
              }}
            >
              Mark as In Progress
            </Button>
          )}

          {!isPendingRequest && allowedNext.includes('Completed') && (
            <Button
              variant="primary"
              onClick={() => {
                onMarkCompleted?.(item.id);
                onClose();
              }}
            >
              Mark as Completed
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookingStatusBadge status={item.status} />
            <Badge variant="neutral">{item.serviceCategory}</Badge>
          </div>
          <span className="text-base font-bold text-ink">
            ${priceLabel}{' '}
            <span className="text-xs font-normal text-ink-secondary">
              ({item.finalPrice ? 'Final' : 'Estimated'})
            </span>
          </span>
        </div>

        {/* Customer Details */}
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Customer Details (Demo)
          </p>
          <CustomerInfoCard
            name={item.customerName}
            photo={item.customerPhoto}
            location={item.customerLocation}
            address={item.address}
            phoneMask={item.customerPhoneMask}
          />
        </div>

        {/* Service Description & Schedule */}
        <div className="space-y-3">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Service Description
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-ink">
              {item.description}
            </p>
          </div>

          <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>
                Date: <strong className="text-ink">{dateLabel}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <Clock className="h-4 w-4 text-secondary" aria-hidden="true" />
              <span>
                Time Slot: <strong className="text-ink">{timeLabel}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-secondary sm:col-span-2">
              <CreditCard className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>
                Payment Method:{' '}
                <strong className="text-ink">{item.paymentMethod}</strong>
              </span>
            </div>
          </div>
        </div>

        {item.attachmentPreview && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Attachment Preview
            </h4>
            <div className="mt-2 overflow-hidden rounded-xl border border-border bg-background p-2">
              <img
                src={item.attachmentPreview.url}
                alt={item.attachmentPreview.caption}
                className="max-h-52 w-full rounded-lg object-contain"
              />
              <p className="mt-1.5 text-center text-xs text-ink-secondary">
                {item.attachmentPreview.caption}
              </p>
            </div>
          </div>
        )}

        {/* Status Timeline */}
        {item.timeline?.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Status Timeline &amp; History
            </h4>
            <ol className="mt-3 space-y-3 border-l-2 border-border pl-4">
              {item.timeline.map((entry, idx) => (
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
        )}
      </div>
    </Modal>
  );
}
