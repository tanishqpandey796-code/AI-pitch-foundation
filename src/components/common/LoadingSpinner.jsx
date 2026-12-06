import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-9 w-9',
};

/**
 * Accessible loading indicator for buttons, cards, and page states.
 */
export default function LoadingSpinner({
  size = 'md',
  label = 'Loading...',
  showLabel = false,
  centered = false,
  className,
}) {
  const content = (
    <span
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-2 text-primary', className)}
    >
      <Loader2
        className={cn('animate-spin', SIZE_CLASSES[size] || SIZE_CLASSES.md)}
        aria-hidden="true"
      />
      {showLabel ? (
        <span className="text-sm font-medium text-ink-secondary">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );

  if (centered) {
    return (
      <div className="flex min-h-[160px] w-full items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}
