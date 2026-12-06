import { Button, Card } from '@/components/common';

/**
 * Consistent filter toolbar container for Admin management tables.
 */
export default function TableFilters({ children, onReset, hasActiveFilters }) {
  return (
    <Card padding="sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {children}
        </div>
        {hasActiveFilters && onReset && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="self-start lg:self-center"
          >
            Reset Filters
          </Button>
        )}
      </div>
    </Card>
  );
}
