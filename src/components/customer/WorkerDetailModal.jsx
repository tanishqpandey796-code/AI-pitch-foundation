import { ShieldCheck, Star, Briefcase, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/common';

/**
 * Detailed professional profile modal triggered from WorkerCard.
 */
export default function WorkerDetailModal({ worker, isOpen, onClose, onBook }) {
  if (!worker) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={worker.name}
      description={worker.profession}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              onBook?.(worker);
            }}
          >
            Book {worker.name.split(' ')[0]}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={worker.photo}
            alt={worker.name}
            className="h-20 w-20 shrink-0 rounded-xl border border-border object-cover"
          />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {worker.verified && (
                <Badge variant="success">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Identity &amp; Trade Verified
                </Badge>
              )}
              <Badge variant="primary">{worker.category}</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <Star
                  className="h-4 w-4 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                {worker.rating.toFixed(1)} ({worker.reviewsCount} reviews)
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-4 w-4" aria-hidden="true" />
                {worker.experienceYears} years experience
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-secondary" aria-hidden="true" />
                {worker.completedJobs} completed jobs
              </span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            About Professional
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">{worker.bio}</p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Core Specialties
          </h4>
          <div className="mt-2 flex flex-wrap gap-2">
            {worker.skills.map((skill) => (
              <Badge key={skill} variant="neutral">
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-2">
          <div className="flex items-center gap-2 text-xs text-ink-secondary">
            <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
            <span>
              Service Area: <strong className="text-ink">{worker.location}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-ink-secondary">
            <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>
              Status: <strong className="text-ink">{worker.availability}</strong>
            </span>
          </div>
          <div className="text-xs text-ink-secondary sm:col-span-2">
            Direct Starting Rate:{' '}
            <strong className="text-sm text-ink">
              ${worker.startingPrice}/visit
            </strong>{' '}
            ({worker.responseTime})
          </div>
        </div>
      </div>
    </Modal>
  );
}
