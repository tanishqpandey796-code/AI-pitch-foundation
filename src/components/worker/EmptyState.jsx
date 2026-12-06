import { Button, Card } from '@/components/common';

/**
 * Clean empty-state panel for empty request queues, filtered tabs, or services.
 */
export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <Card className="py-12 text-center">
      {Icon && (
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-primary">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      {description && (
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div className="mt-5 flex justify-center">
          <Button variant="outline" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </Card>
  );
}
