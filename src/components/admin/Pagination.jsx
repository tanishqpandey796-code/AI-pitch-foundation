import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/common';
import { cn } from '@/utils/cn';

/**
 * Table pagination control bar.
 */
export default function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 sm:flex-row">
      <p className="text-xs text-ink-secondary">
        Showing <strong className="text-ink">{start}</strong>&ndash;
        <strong className="text-ink">{end}</strong> of{' '}
        <strong className="text-ink">{totalItems}</strong> records
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          leftIcon={ChevronLeft}
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Prev
        </Button>

        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={cn(
              'min-h-[36px] min-w-[36px] rounded-lg border px-2.5 text-xs font-medium transition-colors',
              page === currentPage
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-surface text-ink-secondary hover:bg-background hover:text-ink'
            )}
          >
            {page}
          </button>
        ))}

        <Button
          variant="outline"
          size="sm"
          rightIcon={ChevronRight}
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
