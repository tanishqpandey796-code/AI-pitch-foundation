import { Calendar, Clock, CreditCard, CheckCircle2, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Modal } from '@/components/common';
import { VALID_BOOKING_TRANSITIONS } from '@/context/WorkerContext';
import { formatBookingStatus } from '@/utils/statusFormat';
import BookingStatusBadge from './BookingStatusBadge';
import CustomerInfoCard from './CustomerInfoCard';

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

  const isPendingRequest = item.status === 'PENDING';
  const allowedNext = VALID_BOOKING_TRANSITIONS[item.status] || [];
  const dateLabel = item.scheduledDate
    ? new Date(item.scheduledDate).toLocaleDateString()
    : 'TBD';
  const priceLabel = item.finalPrice ?? item.estimatedPrice ?? 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${item.bookingCode} — ${item.serviceTitle}`}
      description={item.category?.name || 'Service Booking'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>

          {!isPendingRequest && item.status !== 'REJECTED' && (
            <Button
              as={Link}
              to={`/worker/messages?bookingId=${item._id}`}
              variant="outline"
              leftIcon={MessageSquare}
              onClick={onClose}
            >
              Chat
            </Button>
          )}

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
                  onAcceptRequest?.(item._id);
                  onClose();
                }}
              >
                Accept Request
              </Button>
            </>
          )}

          {!isPendingRequest && allowedNext.includes('CANCELLED') && (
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

          {!isPendingRequest && allowedNext.includes('IN_PROGRESS') && (
            <Button
              variant="secondary"
              onClick={() => {
                onMarkInProgress?.(item._id);
                onClose();
              }}
            >
              Start Job
            </Button>
          )}

          {!isPendingRequest && allowedNext.includes('COMPLETED') && (
            <Button
              variant="primary"
              onClick={() => {
                onMarkCompleted?.(item._id);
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <BookingStatusBadge status={item.status} />
            <span className="text-xs text-ink-secondary">
              {item.paymentMethod || 'CASH'}
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs text-ink-secondary">
              {item.finalPrice != null ? 'Final Price' : 'Estimated Price'}
            </span>
            <p className="text-lg font-bold text-ink">
              Rs. {Number(priceLabel).toLocaleString()}
            </p>
          </div>
        </div>

        <CustomerInfoCard
          name={item.customer?.name || 'Customer'}
          photo={item.customer?.avatarUrl}
          address={item.serviceAddress}
          phone={item.customer?.phone}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border p-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-ink-secondary">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              Scheduled Date
            </span>
            <p className="mt-1 font-semibold text-ink">{dateLabel}</p>
          </div>
          <div className="rounded-xl border border-border p-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-ink-secondary">
              <Clock className="h-3.5 w-3.5 text-secondary" />
              Time Slot
            </span>
            <p className="mt-1 font-semibold text-ink">{item.timeSlot}</p>
          </div>
          <div className="rounded-xl border border-border p-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-ink-secondary">
              <CreditCard className="h-3.5 w-3.5 text-primary" />
              Payment Method
            </span>
            <p className="mt-1 font-semibold text-ink">{item.paymentMethod || 'CASH'}</p>
          </div>
        </div>

        {item.description && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Job Description
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              {item.description}
            </p>
          </div>
        )}

        {(item.rejectionReason || item.cancellationReason) && (
          <div className="rounded-xl border border-error/25 bg-error-light px-4 py-3 text-xs text-error">
            <span className="font-semibold">
              {item.rejectionReason ? 'Rejection Reason: ' : 'Cancellation Reason: '}
            </span>
            {item.rejectionReason || item.cancellationReason}
          </div>
        )}

        {Array.isArray(item.statusHistory) && item.statusHistory.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Status History
            </h4>
            <div className="space-y-2">
              {item.statusHistory.map((entry, idx) => (
                <div
                  key={`${entry.status}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-xs"
                >
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                    <CheckCircle2 className="h-3.5 w-3.5 text-secondary" />
                    {formatBookingStatus(entry.status)}
                    {entry.reason ? ` — ${entry.reason}` : ''}
                  </span>
                  <span className="text-ink-secondary">
                    {entry.changedAt ? new Date(entry.changedAt).toLocaleString() : ''}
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
