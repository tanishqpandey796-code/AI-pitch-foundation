import PageHeader from './PageHeader';
import Card from './Card';
import Badge from './Badge';

/**
 * Reusable foundation placeholder view for routes queued for full implementation.
 */
export default function PlaceholderPage({
  title,
  description,
  areaLabel,
  badgeVariant = 'primary',
  routePath,
  plannedSections = [],
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        badge={
          areaLabel && (
            <Badge variant={badgeVariant} dot>
              {areaLabel}
            </Badge>
          )
        }
      />

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Foundation Route Ready
            </p>
            <h2 className="mt-1 text-base font-semibold text-ink">
              {title} Workspace
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              This screen is wired into the application layout and router. Full
              module UI and API bindings will be implemented in upcoming tasks.
            </p>
          </div>
          {routePath && (
            <code className="shrink-0 self-start break-all rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-primary">
              {routePath}
            </code>
          )}
        </div>

        {plannedSections.length > 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {plannedSections.map((section) => (
              <div
                key={section.title}
                className="rounded-lg border border-dashed border-border bg-background/60 p-4"
              >
                <p className="text-sm font-medium text-ink">{section.title}</p>
                <p className="mt-1 text-xs text-ink-secondary">
                  {section.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
