import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Badge, Button, Card } from '@/components/common';
import { getCategoryIcon } from '@/utils/categoryIcons';

/**
 * Reusable category card backed by MongoDB Category documents.
 */
export default function ServiceCategoryCard({
  category,
  onQuickBook,
  onTagClick,
  compact = false,
}) {
  const Icon = getCategoryIcon(category.iconKey);

  return (
    <Card className="flex flex-col justify-between transition-shadow duration-150 hover:shadow-elevated">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>

          <Badge variant={category.isActive ? 'secondary' : 'neutral'} dot>
            {category.isActive ? 'Available' : 'Inactive'}
          </Badge>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-ink">{category.name}</h3>
          <span className="text-xs font-medium text-ink-secondary">
            From{' '}
            <strong className="text-ink">${category.startingPrice ?? 40}</strong>
          </span>
        </div>

        {!compact && (
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {category.description}
          </p>
        )}

        {category.popularTags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {category.popularTags.slice(0, compact ? 2 : 4).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick?.(category._id, tag)}
                className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-primary/30 hover:bg-primary-light hover:text-primary"
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <Button
          as={Link}
          to={`/customer/workers?category=${encodeURIComponent(category._id)}`}
          variant="outline"
          size="sm"
          className="flex-1"
          rightIcon={ArrowRight}
        >
          Find Workers
        </Button>
        {onQuickBook && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onQuickBook(category._id)}
          >
            Quick Book
          </Button>
        )}
      </div>
    </Card>
  );
}
