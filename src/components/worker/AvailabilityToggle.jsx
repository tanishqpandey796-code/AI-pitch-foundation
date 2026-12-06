import { cn } from '@/utils/cn';

export default function AvailabilityToggle({
  isAvailable,
  onToggle,
  disabled = false,
  compact = false,
  className,
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isAvailable}
      disabled={disabled}
      aria-label={`Worker availability: ${isAvailable ? 'Available' : 'Unavailable'}`}
      onClick={onToggle}
      className={cn(
        'inline-flex min-h-[40px] items-center gap-2.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50',
        isAvailable
          ? 'border-success/30 bg-success-light text-success hover:bg-success-light/80'
          : 'border-border bg-background text-ink-secondary hover:text-ink',
        className
      )}
    >
      <span
        className={cn(
          'h-2.5 w-2.5 shrink-0 rounded-full',
          isAvailable ? 'bg-success' : 'bg-ink-secondary'
        )}
        aria-hidden="true"
      />
      <span>{isAvailable ? 'Available' : 'Unavailable'}</span>
      {!compact && (
        <span className="hidden text-[11px] font-normal opacity-80 sm:inline">
          ({isAvailable ? 'Online' : 'Offline'})
        </span>
      )}
    </button>
  );
}
