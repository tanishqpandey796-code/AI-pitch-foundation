import { MapPin, ChevronDown } from 'lucide-react';
import {
  DEFAULT_SERVICE_AREAS,
  useCustomer,
} from '@/context/CustomerContext';
import { cn } from '@/utils/cn';

/**
 * Compact service area selector bound to CustomerContext selectedLocation.
 */
export default function LocationSelector({ className, compact = false }) {
  const { selectedLocation, setSelectedLocation, addresses } = useCustomer();

  const areaOptions = Array.from(
    new Set([
      ...DEFAULT_SERVICE_AREAS,
      ...addresses.map((a) => a.area).filter(Boolean),
    ])
  );

  return (
    <div className={cn('relative inline-flex items-center', className)}>
      <MapPin
        className="pointer-events-none absolute left-3 h-4 w-4 text-secondary"
        aria-hidden="true"
      />
      <select
        aria-label="Select service location"
        value={selectedLocation}
        onChange={(event) => setSelectedLocation(event.target.value)}
        className={cn(
          'appearance-none rounded-lg border border-border bg-surface text-sm font-medium text-ink',
          'transition-colors hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15',
          compact
            ? 'min-h-[40px] max-w-[165px] py-1.5 pl-9 pr-8 text-xs sm:max-w-[205px] sm:text-sm'
            : 'min-h-[44px] w-full py-2 pl-9 pr-9'
        )}
      >
        {areaOptions.map((loc) => (
          <option key={loc} value={loc}>
            {loc}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 h-4 w-4 text-ink-secondary"
        aria-hidden="true"
      />
    </div>
  );
}
