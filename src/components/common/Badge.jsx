import { cn } from '@/utils/cn';

const VARIANT_CLASSES = {
  neutral: 'bg-background text-ink-secondary border-border',
  primary: 'bg-primary-light text-primary border-primary/15',
  secondary: 'bg-secondary-light text-secondary-hover border-secondary/20',
  success: 'bg-success-light text-success border-success/20',
  error: 'bg-error-light text-error border-error/20',
};

const DOT_CLASSES = {
  neutral: 'bg-ink-secondary',
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  success: 'bg-success',
  error: 'bg-error',
};

/**
 * Compact status or category pill badge.
 */
export default function Badge({
  children,
  variant = 'neutral',
  dot = false,
  className,
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral,
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            DOT_CLASSES[variant] || DOT_CLASSES.neutral
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
