import { useEffect, useState } from 'react';
import { Button, Modal } from '@/components/common';

const ACTION_CONFIG = {
  approve: {
    title: 'Approve Worker Verification',
    label: 'Approve Worker',
    variant: 'primary',
    requireReason: false,
    noteLabel: 'Verification Note (Optional)',
    placeholder: 'e.g. Demo credentials checked.',
  },
  reject: {
    title: 'Reject Worker Verification',
    label: 'Confirm Rejection',
    variant: 'danger',
    requireReason: true,
    noteLabel: 'Rejection Reason',
    placeholder: 'Explain why this worker application is rejected...',
  },
  docs: {
    title: 'Request Additional Documents',
    label: 'Send Document Request',
    variant: 'primary',
    requireReason: true,
    noteLabel: 'Requested Documents / Note',
    placeholder: 'Specify which demo document placeholder is needed...',
  },
  suspend: {
    title: 'Suspend Worker Account',
    label: 'Confirm Suspension',
    variant: 'danger',
    requireReason: true,
    noteLabel: 'Suspension Reason',
    placeholder: 'Provide an administrative reason for suspension...',
  },
  reactivate: {
    title: 'Reactivate Worker Account',
    label: 'Reactivate Worker',
    variant: 'secondary',
    requireReason: false,
    noteLabel: 'Reactivation Note (Optional)',
    placeholder: 'Optional note for audit trail...',
  },
};

/**
 * Modal for Admin worker verification and account moderation actions.
 */
export default function VerificationModal({
  isOpen,
  onClose,
  worker,
  actionType = 'approve',
  onSubmit,
}) {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setNote('');
      setError('');
    }
  }, [isOpen, worker, actionType]);

  if (!worker) return null;

  const cfg = ACTION_CONFIG[actionType] || ACTION_CONFIG.approve;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (cfg.requireReason && !note.trim()) {
      setError('Please enter a reason/note before confirming.');
      return;
    }
    onSubmit?.(worker.id, actionType, note.trim());
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={cfg.title}
      description={`${worker.name} (${worker.id}) — ${worker.profession}`}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="verification-note" className="text-sm font-medium text-ink">
            {cfg.noteLabel}
            {cfg.requireReason && (
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            )}
          </label>
          <textarea
            id="verification-note"
            rows={3}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              if (error) setError('');
            }}
            placeholder={cfg.placeholder}
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          {error && <p className="text-xs text-error">{error}</p>}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant={cfg.variant}>
            {cfg.label}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
