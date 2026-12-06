import {
  Briefcase,
  Info,
  Mail,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';
import { Badge, Button, Modal } from '@/components/common';
import { buildInitialsAvatar } from '@/utils/avatars';
import StatusBadge from './StatusBadge';

export default function WorkerDetailsModal({
  worker,
  isOpen,
  onClose,
  onOpenVerificationAction,
}) {
  if (!worker) return null;

  const user = worker.user || {};
  const isSuspended = user.accountStatus === 'suspended';
  const isVerified = worker.verificationStatus === 'verified';
  const avatarUrl =
    user.avatarUrl || buildInitialsAvatar(user.name || 'Worker', '#E6F8F6', '#0D9488');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user.name || 'Worker Profile'}
      description={`${worker.profession} • Worker verification & profile inspection`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {!isVerified && (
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
          {(worker.verificationStatus === 'pending' ||
            worker.verificationStatus === 'documents_requested') && (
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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={avatarUrl}
            alt={user.name || 'Worker'}
            className="h-16 w-16 shrink-0 rounded-xl border border-border object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-ink">
                {user.name || 'Worker'}
              </h3>
              <StatusBadge status={worker.verificationStatus} />
              <StatusBadge status={user.accountStatus || 'active'} />
            </div>
            <p className="mt-1 text-xs text-ink-secondary">
              {worker.profession} &middot; {worker.experienceYears || 0} yrs experience &middot;{' '}
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {Number(worker.rating || 0).toFixed(1)} ({worker.reviewsCount || 0})
              </span>
            </p>
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border border-border bg-background p-4 text-xs sm:grid-cols-2">
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Mail className="h-4 w-4 text-primary" />
            <span className="truncate">{user.email}</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Phone className="h-4 w-4 text-secondary" />
            <span>{user.phone || 'N/A'}</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <MapPin className="h-4 w-4 text-secondary" />
            <span>{worker.locationLabel || worker.serviceAreas?.join(', ') || 'No areas set'}</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Briefcase className="h-4 w-4 text-primary" />
            <span>
              Rs. {Number(worker.startingPrice ?? 0).toLocaleString()} ({worker.pricingType || 'starting'})
            </span>
          </span>
        </div>

        {worker.bio && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Bio
            </h4>
            <p className="mt-1 text-sm text-ink">{worker.bio}</p>
          </div>
        )}

        {Array.isArray(worker.skills) && worker.skills.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Skills
            </h4>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {worker.skills.map((skill) => (
                <Badge key={skill} variant="neutral">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {worker.verificationReason && (
          <div className="rounded-xl border border-border bg-background p-3 text-xs text-ink-secondary">
            <strong className="text-ink">Latest Admin Note:</strong>{' '}
            {worker.verificationReason}
          </div>
        )}

        <div className="flex items-start gap-2 rounded-xl border border-border bg-background/60 p-3 text-xs text-ink-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            Binary document file attachments are not enabled in this release; moderation
            decisions update live verification status and audit notes in MongoDB.
          </span>
        </div>
      </div>
    </Modal>
  );
}
