import { useEffect, useState } from 'react';
import { Button, Modal } from '@/components/common';

/**
 * Reusable confirmation modal supporting optional required reason input.
 */
export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  message,
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
  requireReason = false,
  reasonLabel = 'Reason',
  reasonPlaceholder = 'Enter reason...',
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setError('');
    }
  }, [isOpen]);

  const handleConfirm = (event) => {
    event.preventDefault();
    if (requireReason && !reason.trim()) {
      setError('A reason is required to complete this action.');
      return;
    }
    onConfirm?.(reason.trim());
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
    >
      <form onSubmit={handleConfirm} className="space-y-4">
        {message && <p className="text-sm text-ink-secondary">{message}</p>}

        {requireReason && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="confirm-reason"
              className="text-sm font-medium text-ink"
            >
              {reasonLabel}
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id="confirm-reason"
              rows={3}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                if (error) setError('');
              }}
              placeholder={reasonPlaceholder}
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {error && <p className="text-xs text-error">{error}</p>}
          </div>
        )}

        <div className="flex justify-end gap-2.5 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant={confirmVariant}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
