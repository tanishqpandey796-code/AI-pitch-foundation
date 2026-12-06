import { Clock, Edit3, Trash2 } from 'lucide-react';
import { Badge, Button, Card } from '@/components/common';

/**
 * Worker service offering card with pricing type, availability toggle, Edit, and Remove.
 */
export default function WorkerServiceCard({
  service,
  onEdit,
  onRemove,
  onToggleAvailability,
}) {
  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-elevated">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="primary">{service.category}</Badge>
          <button
            type="button"
            role="switch"
            aria-checked={service.available}
            onClick={() => onToggleAvailability?.(service.id)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-background"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                service.available ? 'bg-success' : 'bg-ink-secondary'
              }`}
              aria-hidden="true"
            />
            <span className={service.available ? 'text-success' : 'text-ink-secondary'}>
              {service.available ? 'Active' : 'Paused'}
            </span>
          </button>
        </div>

        <h3 className="mt-3 text-base font-semibold text-ink">
          {service.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          {service.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background/70 px-3 py-2.5 text-xs">
          <div>
            <span className="text-ink-secondary">
              {service.pricingType === 'fixed' ? 'Fixed Price' : 'Starting Price'}
            </span>
            <p className="text-base font-bold text-ink">${service.price}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-ink-secondary">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {service.duration}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
        <Button
          variant="outline"
          size="sm"
          leftIcon={Edit3}
          className="flex-1"
          onClick={() => onEdit?.(service)}
        >
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={Trash2}
          className="text-error hover:bg-error-light hover:text-error"
          onClick={() => onRemove?.(service)}
        >
          Remove
        </Button>
      </div>
    </Card>
  );
}
