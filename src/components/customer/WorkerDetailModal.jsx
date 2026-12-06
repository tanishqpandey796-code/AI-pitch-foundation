import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Star,
  Briefcase,
  MapPin,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { Badge, Button, LoadingSpinner, Modal } from '@/components/common';
import { buildInitialsAvatar } from '@/utils/avatars';
import { listWorkerReviews } from '@/services/reviewService';
import { getApiErrorMessage } from '@/services/api';

/**
 * Detailed professional modal loading live reviews from GET /api/v1/workers/:id/reviews.
 */
export default function WorkerDetailModal({ worker, isOpen, onClose, onBook }) {
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState('');

  useEffect(() => {
    if (!isOpen || !worker?._id) return undefined;
    let active = true;
    setReviewsLoading(true);
    setReviewsError('');

    listWorkerReviews(worker._id, { limit: 5 })
      .then((res) => {
        if (active) setReviews(res.items);
      })
      .catch((err) => {
        if (active) setReviewsError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, worker?._id]);

  if (!worker) return null;

  const name = worker.user?.name || 'Verified Professional';
  const photo =
    worker.user?.avatarUrl || buildInitialsAvatar(name, '#EBF1F8', '#173B68');
  const locationText =
    worker.locationLabel || worker.serviceAreas?.[0] || 'Local Area';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={name}
      description={worker.profession}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            disabled={!worker.isAvailable}
            onClick={() => {
              onClose();
              onBook?.(worker);
            }}
          >
            {worker.isAvailable
              ? `Book ${name.split(' ')[0]}`
              : 'Currently Unavailable'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={photo}
            alt={name}
            className="h-20 w-20 shrink-0 rounded-xl border border-border object-cover"
          />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {worker.verificationStatus === 'verified' && (
                <Badge variant="success">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Verified Professional
                </Badge>
              )}
              {worker.categories?.map((cat) => (
                <Badge key={cat._id || cat.name} variant="primary">
                  {cat.name}
                </Badge>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <Star
                  className="h-4 w-4 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                {Number(worker.rating || 0).toFixed(1)} ({worker.reviewsCount || 0}{' '}
                reviews)
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-4 w-4" aria-hidden="true" />
                {worker.experienceYears || 0} years experience
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-secondary" aria-hidden="true" />
                {worker.completedJobs || 0} completed jobs
              </span>
            </div>
          </div>
        </div>

        {worker.bio && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              About Professional
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              {worker.bio}
            </p>
          </div>
        )}

        {worker.skills?.length > 0 && (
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
        )}

        <div className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-2">
          <div className="flex items-center gap-2 text-xs text-ink-secondary">
            <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
            <span>
              Service Area: <strong className="text-ink">{locationText}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-ink-secondary">
            <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>
              Availability:{' '}
              <strong className="text-ink">
                {worker.isAvailable ? 'Available' : 'Offline'}
              </strong>
            </span>
          </div>
          <div className="text-xs text-ink-secondary sm:col-span-2">
            Direct Rate ({worker.pricingType || 'starting'}):{' '}
            <strong className="text-sm text-ink">
              ${worker.startingPrice ?? 40}/visit
            </strong>
          </div>
        </div>

        {/* Live Reviews */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Verified Customer Reviews
          </h4>
          {reviewsLoading ? (
            <div className="py-4">
              <LoadingSpinner size="sm" showLabel label="Loading reviews..." />
            </div>
          ) : reviewsError ? (
            <p className="mt-2 text-xs text-error">{reviewsError}</p>
          ) : reviews.length === 0 ? (
            <p className="mt-2 text-xs text-ink-secondary">
              No reviews submitted yet.
            </p>
          ) : (
            <div className="mt-2 space-y-2.5">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="rounded-lg border border-border bg-surface p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">
                      {rev.customer?.name || 'Customer'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-ink">
                      <Star
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                      {rev.rating}/5
                    </span>
                  </div>
                  {rev.comment && (
                    <p className="mt-1 text-ink-secondary">{rev.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
