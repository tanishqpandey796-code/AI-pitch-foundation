import {
  Briefcase,
  FileText,
  Info,
  Mail,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';
import { Badge, Button, Modal } from '@/components/common';
import StatusBadge from './StatusBadge';

/**
 * Comprehensive worker inspection modal: personal & professional info, skills,
 * pricing, service areas, portfolio preview, document preview placeholders,
 * verification history, and verification action triggers.
 */
export default function WorkerDetailsModal({
  worker,
  isOpen,
  onClose,
  onOpenVerificationAction,
}) {
  if (!worker) return null;

  const isSuspended = worker.accountStatus === 'Suspended';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${worker.name} (${worker.id})`}
      description={`${worker.profession} • Demo worker profile & credential inspection`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {worker.verificationStatus !== 'Verified' && (
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onOpenVerificationAction?.(worker, 'approve');
              }}
            >
              Approve Worker
            </Button>
          )}
          {worker.verificationStatus === 'Pending Verification' && (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  onClose();
                  onOpenVerificationAction?.(worker, 'docs');
                }}
              >
                Request Docs
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  onClose();
                  onOpenVerificationAction?.(worker, 'reject');
                }}
              >
                Reject
              </Button>
            </>
          )}
          {isSuspended ? (
            <Button
              variant="secondary"
              onClick={() => {
                onClose();
                onOpenVerificationAction?.(worker, 'reactivate');
              }}
            >
              Reactivate Worker
            </Button>
          ) : (
            <Button
              variant="ghost"
              className="text-error hover:bg-error-light hover:text-error"
              onClick={() => {
                onClose();
                onOpenVerificationAction?.(worker, 'suspend');
              }}
            >
              Suspend Worker
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        {/* Header Summary */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={worker.photo}
            alt={worker.name}
            className="h-16 w-16 shrink-0 rounded-xl border border-border object-cover"
          />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={worker.verificationStatus} />
              <StatusBadge status={worker.accountStatus} />
              <Badge variant="neutral">Joined {worker.joinedDate}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <Star
                  className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                {worker.rating.toFixed(1)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                {worker.experienceYears} yrs exp &middot; {worker.completedJobs}{' '}
                jobs
              </span>
              <span>Starting from ${worker.startingPrice}/visit</span>
            </div>
          </div>
        </div>

        {/* Personal & Contact Info */}
        <div className="grid gap-3 rounded-xl border border-border bg-background p-4 text-xs sm:grid-cols-2">
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
            {worker.email}
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Phone className="h-4 w-4 text-secondary" aria-hidden="true" />
            {worker.phone}
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
            Primary: <strong className="text-ink">{worker.serviceLocation}</strong>
          </span>
          <span className="text-ink-secondary">
            Areas: <strong className="text-ink">{worker.serviceAreas.join(', ')}</strong>
          </span>
        </div>

        {/* Skills & Categories */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Skills
            </h4>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {worker.skills.map((skill) => (
                <Badge key={skill} variant="primary">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Service Categories
            </h4>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {worker.serviceCategories.map((cat) => (
                <Badge key={cat} variant="secondary">
                  {cat}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Portfolio Preview */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Portfolio Preview (Demo)
          </h4>
          {worker.portfolio?.length ? (
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {worker.portfolio.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-lg border border-border bg-background"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-28 w-full object-cover"
                  />
                  <p className="px-3 py-2 text-xs font-medium text-ink">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 rounded-lg border border-dashed border-border p-3 text-xs text-ink-secondary">
              No portfolio samples submitted yet.
            </p>
          )}
        </div>

        {/* Document Preview Placeholders */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Document Placeholders (Demo Only)
          </h4>
          <div className="mt-2 space-y-2">
            {worker.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs"
              >
                <span className="inline-flex items-center gap-2 font-medium text-ink">
                  <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                  {doc.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-ink-secondary">{doc.submittedAt}</span>
                  <Badge variant="neutral">{doc.status}</Badge>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-start gap-2 rounded-lg border border-primary/20 bg-primary-light p-2.5 text-xs text-primary">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Document placeholders are for UI demonstration only; no real
              document verification or authenticity check is performed.
            </span>
          </div>
        </div>

        {/* Verification History */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Verification History
          </h4>
          <div className="mt-2 space-y-2 border-l-2 border-border pl-3.5">
            {worker.verificationHistory.map((entry, idx) => (
              <div key={`${entry.date}-${idx}`} className="text-xs">
                <span className="font-semibold text-ink">{entry.action}</span>{' '}
                <span className="text-ink-secondary">({entry.date})</span>
                <p className="text-ink-secondary">{entry.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
