import { Card } from '@/components/common';
import { cn } from '@/utils/cn';

const TONE_CLASSES = {
  primary: 'bg-primary-light text-primary',
  secondary: 'bg-secondary-light text-secondary-hover',
  success: 'bg-success-light text-success',
  neutral: 'bg-background text-ink-secondary',
};

/**
 * Clean KPI summary card for the Worker Dashboard.
 */
export default function WorkerStatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'primary',
}) {
  return (
    <Card className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
          {label}
        </p>
        <p className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {value}
        </p>
        {subtext && (
          <p className="mt-1 truncate text-xs text-ink-secondary">{subtext}</p>
        )}
      </div>

      {Icon && (
        <span
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
            TONE_CLASSES[tone] || TONE_CLASSES.primary
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
    </Card>
  );
}
