import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Reusable select input matching the Input component styling.
 */
export default function Select({
  label,
  id,
  options = [],
  placeholder,
  error,
  helperText,
  required = false,
  className,
  selectClassName,
  children,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const feedbackId = `${selectId}-feedback`;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-ink">
          {label}
          {required && (
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative">
        <select
          id={selectId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? feedbackId : undefined}
          className={cn(
            'min-h-[42px] w-full appearance-none rounded-lg border bg-surface py-2 pl-3.5 pr-10 text-sm text-ink',
            'transition-colors duration-150 focus:outline-none focus:ring-2',
            error
              ? 'border-error focus:border-error focus:ring-error/15'
              : 'border-border focus:border-primary focus:ring-primary/15',
            'disabled:cursor-not-allowed disabled:bg-background disabled:text-ink-secondary',
            selectClassName
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
          {children}
        </select>

        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
          aria-hidden="true"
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
