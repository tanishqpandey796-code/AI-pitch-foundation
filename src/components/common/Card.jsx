import { cn } from '@/utils/cn';

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

/**
 * Surface container card with subtle border and shadow.
 */
export default function Card({
  children,
  padding = 'md',
  className,
  ...props
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface shadow-card',
        PADDING_CLASSES[padding] ?? PADDING_CLASSES.md,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4 mb-4',
        className
      )}
    >
      <div>
        {title && <h3 className="text-base font-semibold text-ink">{title}</h3>}
        {subtitle && (
          <p className="mt-0.5 text-sm text-ink-secondary">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
