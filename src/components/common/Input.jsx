import { useId } from 'react';
import { cn } from '@/utils/cn';

/**
 * Reusable form text input with label, optional icon, helper text, and error display.
 */
export default function Input({
  label,
  id,
  error,
  helperText,
  leftIcon: LeftIcon,
  required = false,
  className,
  inputClassName,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const feedbackId = `${inputId}-feedback`;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-ink"
        >
          {label}
          {required && (
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
            aria-hidden="true"
          />
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? feedbackId : undefined}
          className={cn(
            'min-h-[42px] w-full rounded-lg border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70',
            'transition-colors duration-150 focus:outline-none focus:ring-2',
            error
              ? 'border-error focus:border-error focus:ring-error/15'
              : 'border-border focus:border-primary focus:ring-primary/15',
            'disabled:cursor-not-allowed disabled:bg-background disabled:text-ink-secondary',
            LeftIcon && 'pl-10',
            inputClassName
          )}
          {...props}
        />
      </div>

      {(error || helperText) && (
        <p
          id={feedbackId}
          className={cn(
            'text-xs',
            error ? 'text-error' : 'text-ink-secondary'
          )}
        >
          {error || helperText}
        </p>
      )}
    </div>
  );
}
