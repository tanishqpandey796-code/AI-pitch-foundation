import { useEffect, useState } from 'react';
import { Button, Modal, Select } from '@/components/common';
import StatusBadge from './StatusBadge';

const REPORT_STATUS_OPTIONS = [
  { value: 'OPEN', label: 'Open' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export default function ReportDetailsModal({
  report,
  isOpen,
  onClose,
  onSave,
}) {
  const [status, setStatus] = useState('OPEN');
  const [adminNotes, setAdminNotes] = useState('');
  const [resolutionReason, setResolutionReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !report) return;
    setStatus(report.status || 'OPEN');
    setAdminNotes(report.adminNotes || '');
    setResolutionReason(report.resolutionReason || '');
    setError('');
    setSubmitting(false);
  }, [isOpen, report]);

  if (!report) return null;

  const requiresResolution = status === 'RESOLVED' || status === 'REJECTED';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (requiresResolution && resolutionReason.trim().length < 3) {
      setError('Please record a resolution reason (at least 3 characters) for Resolved/Rejected reports.');
      return;
    }
    setSubmitting(true);
    try {
      await onSave?.(report._id, {
        status,
        adminNotes: adminNotes.trim(),
        resolutionReason: resolutionReason.trim(),
      });
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Failed to save report update.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${report.reportCode} — ${report.category}`}
      description={`Submitted ${
        report.createdAt ? new Date(report.createdAt).toLocaleDateString() : ''
      } • Booking Ref ${report.booking?.bookingCode || 'N/A'}`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={report.status} />
          <span className="text-xs text-ink-secondary">{report.reportCode}</span>
        </div>

        <div className="grid gap-3 rounded-xl border border-border bg-background p-4 text-xs sm:grid-cols-2">
          <div>
            <span className="text-ink-secondary">Customer:</span>
            <p className="mt-0.5 font-semibold text-ink">
              {report.customer?.name || 'Customer'}
            </p>
            {report.customer?.email && (
              <p className="text-ink-secondary">{report.customer.email}</p>
            )}
          </div>
          <div>
            <span className="text-ink-secondary">Worker:</span>
            <p className="mt-0.5 font-semibold text-ink">
              {report.worker?.name || 'Worker'}
            </p>
            {report.worker?.email && (
              <p className="text-ink-secondary">{report.worker.email}</p>
            )}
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
          <label className="text-sm font-medium text-ink">Admin Notes</label>
          <textarea
            rows={2}
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Internal investigation notes..."
            className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-ink">
            Resolution Reason {requiresResolution ? '*' : '(Optional)'}
          </label>
          <textarea
            rows={2}
            value={resolutionReason}
            onChange={(e) => {
              setResolutionReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="Summary of administrative resolution..."
            className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>

        {error && <p className="text-xs text-error">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Update Report'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
