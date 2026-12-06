import { useEffect, useState } from 'react';
import { Badge, Button, Modal, Select } from '@/components/common';
import StatusBadge from './StatusBadge';

const REPORT_STATUS_OPTIONS = [
  { value: 'Open', label: 'Open' },
  { value: 'Under Review', label: 'Under Review' },
  { value: 'Resolved', label: 'Resolved' },
  { value: 'Rejected', label: 'Rejected' },
];

/**
 * Complaint/Report inspection modal allowing Admin to update local report status,
 * internal notes, and resolution reason.
 */
export default function ReportDetailsModal({
  report,
  isOpen,
  onClose,
  onSave,
}) {
  const [status, setStatus] = useState('Open');
  const [adminNotes, setAdminNotes] = useState('');
  const [resolutionReason, setResolutionReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !report) return;
    setStatus(report.status);
    setAdminNotes(report.adminNotes || '');
    setResolutionReason(report.resolutionReason || '');
    setError('');
  }, [isOpen, report]);

  if (!report) return null;

  const requiresResolution = status === 'Resolved' || status === 'Rejected';

  const handleSubmit = (event) => {
    event.preventDefault();
    if (requiresResolution && !resolutionReason.trim()) {
      setError('Please record a resolution/closing reason for Resolved or Rejected reports.');
      return;
    }
    onSave?.(report.id, {
      status,
      adminNotes: adminNotes.trim(),
      resolutionReason: resolutionReason.trim(),
    });
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${report.id} — ${report.category}`}
      description={`Submitted ${report.dateSubmitted} • Booking Ref ${report.bookingRef}`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={report.status} />
          <Badge variant="neutral">Demo Complaint Record</Badge>
        </div>

        <div className="grid gap-3 rounded-xl border border-border bg-background p-4 text-xs sm:grid-cols-2">
          <div>
            <span className="text-ink-secondary">Customer:</span>
            <p className="mt-0.5 font-semibold text-ink">
              {report.customerName} ({report.customerId})
            </p>
          </div>
          <div>
            <span className="text-ink-secondary">Worker:</span>
            <p className="mt-0.5 font-semibold text-ink">
              {report.workerName} ({report.workerId})
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Complaint Description
          </h4>
          <p className="mt-1.5 rounded-lg border border-border bg-surface p-3 text-sm leading-relaxed text-ink">
            {report.description}
          </p>
        </div>

        <Select
          label="Report Status"
          options={REPORT_STATUS_OPTIONS}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            if (error) setError('');
          }}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="admin-notes"
            className="text-sm font-medium text-ink"
          >
            Admin Notes (Internal Demo Log)
          </label>
          <textarea
            id="admin-notes"
            rows={2}
            value={adminNotes}
            onChange={(event) => setAdminNotes(event.target.value)}
            placeholder="Record internal review observations..."
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="resolution-reason"
            className="text-sm font-medium text-ink"
          >
            Resolution / Closing Reason
            {requiresResolution && (
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            )}
          </label>
          <textarea
            id="resolution-reason"
            rows={2}
            value={resolutionReason}
            onChange={(event) => {
              setResolutionReason(event.target.value);
              if (error) setError('');
            }}
            placeholder="Record final outcome or closing reason..."
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          {error && <p className="text-xs text-error">{error}</p>}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Update Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
