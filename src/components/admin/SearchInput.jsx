import { Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Accessible search input with clear button for admin tables and catalogs.
 */
export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  className,
}) {
  return (
    <div className={cn('relative', className)}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className="min-h-[42px] w-full rounded-lg border border-border bg-background pl-10 pr-9 text-sm text-ink placeholder:text-ink-secondary/75 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange?.('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-ink-secondary hover:bg-background hover:text-ink"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
