import { ShieldCheck, Star, Briefcase, MapPin } from 'lucide-react';
import { Badge, Button, Card } from '@/components/common';

/**
 * Reusable verified professional profile card for Dashboard and Find Workers.
 */
export default function WorkerCard({ worker, onViewDetails, onBookNow }) {
  return (
    <Card className="flex flex-col justify-between transition-shadow duration-150 hover:shadow-elevated">
      <div>
        <div className="flex items-start gap-3.5">
          <img
            src={worker.photo}
            alt={worker.name}
            className="h-16 w-16 shrink-0 rounded-xl border border-border object-cover"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="truncate text-base font-semibold text-ink">
                {worker.name}
              </h3>
              {worker.verified && (
                <Badge variant="success" className="gap-1">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Verified
                </Badge>
              )}
            </div>

            <p className="mt-0.5 truncate text-sm font-medium text-primary">
              {worker.profession}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1 font-medium text-ink">
                <Star
                  className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                {worker.rating.toFixed(1)}
                <span className="font-normal text-ink-secondary">
                  ({worker.reviewsCount})
                </span>
              </span>

              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                {worker.experienceYears} yrs exp
              </span>
            </div>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
          {worker.bio}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background/70 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1 text-ink-secondary">
            <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            {worker.location}
          </span>
          <span className="font-semibold text-ink">
            From ${worker.startingPrice}
            <span className="font-normal text-ink-secondary">/visit</span>
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onViewDetails?.(worker)}
        >
          View Profile
        </Button>
        <Button
          variant="primary"
          size="sm"
          className="flex-1"
          onClick={() => onBookNow?.(worker)}
        >
          Book Now
        </Button>
      </div>
    </Card>
  );
}
