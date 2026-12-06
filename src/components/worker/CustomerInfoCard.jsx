import { MapPin, Phone } from 'lucide-react';
import { buildInitialsAvatar } from '@/utils/avatars';

export default function CustomerInfoCard({
  name = 'Customer',
  photo,
  address,
  phone,
  compact = false,
}) {
  const avatarSrc = photo || buildInitialsAvatar(name, '#EBF1F8', '#173B68');

  return (
    <div className="flex items-start gap-3">
      <img
        src={avatarSrc}
        alt={name}
        className="h-11 w-11 shrink-0 rounded-xl border border-border object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-ink">{name}</span>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
          {address && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
              <span className="truncate">{address}</span>
            </span>
          )}
          {!compact && phone && (
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>{phone}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
