import { MapPin, Phone } from 'lucide-react';
import { Badge } from '@/components/common';

/**
 * Reusable demo customer info block inside request cards, booking cards, and modals.
 */
export default function CustomerInfoCard({
  name,
  photo,
  location,
  address,
  phoneMask,
  compact = false,
}) {
  return (
    <div className="flex items-start gap-3">
      {photo && (
        <img
          src={photo}
          alt={name}
          className="h-11 w-11 shrink-0 rounded-xl border border-border object-cover"
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-ink">{name}</span>
          <Badge variant="neutral">Demo Customer</Badge>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
          {(address || location) && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
              <span className="truncate">{compact ? location : address || location}</span>
            </span>
          )}
          {!compact && phoneMask && (
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>{phoneMask}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
