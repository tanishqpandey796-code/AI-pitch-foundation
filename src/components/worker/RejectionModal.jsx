import { useEffect, useState } from 'react';
import { Button, Modal } from '@/components/common';

const QUICK_REASONS = [
  'Schedule conflict at requested time',
  'Outside current service area',
  'Task requires specialized tools not available',
];

/**
 * Confirmation modal requiring a reason when rejecting a request or cancelling a booking.
 */
export default function RejectionModal({
  isOpen,
  onClose,
  onConfirm,
  target,
  mode = 'reject',
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setError('');
    }
  }, [isOpen, target]);

  if (!target) return null;

  const isCancelMode = mode === 'cancel';
  const title = isCancelMode ? 'Cancel Booking' : 'Reject Booking Request';
  const actionLabel = isCancelMode ? 'Confirm Cancellation' : 'Confirm Rejection';

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!reason.trim()) {
      setError('Please enter a short reason before confirming.');
      return;
    }
    onConfirm?.(target.id, reason.trim());
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={`${target.id} — ${target.serviceTitle} (${target.customerName})`}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-medium text-ink-secondary">
            Quick reasons:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_REASONS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setReason(preset);
                  setError('');
                }}
                className="rounded-md border border-border bg-background px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-primary/40 hover:text-ink"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="rejection-reason" className="text-sm font-medium text-ink">
            {isCancelMode ? 'Cancellation Reason' : 'Rejection Reason'}
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id="rejection-reason"
            rows={3}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError('');
            }}
            placeholder="Explain why you cannot take this booking..."
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          {error && <p className="text-xs text-error">{error}</p>}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>
            Keep {isCancelMode ? 'Booking' : 'Request'}
          </Button>
          <Button type="submit" variant="danger">
            {actionLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
