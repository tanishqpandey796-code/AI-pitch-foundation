import { ArrowUpDown } from 'lucide-react';
import { Card } from '@/components/common';
import { cn } from '@/utils/cn';

/**
 * Responsive enterprise data table with optional column sorting and isolated horizontal scroll.
 */
export default function DataTable({
  columns = [],
  data = [],
  keyExtractor = (row) => row.id,
  sortField,
  sortDirection,
  onSort,
  emptyState,
}) {
  if (data.length === 0 && emptyState) {
    return emptyState;
  }

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-background/80">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ink-secondary',
                    col.align === 'right' && 'text-right',
                    col.className
                  )}
                >
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className={cn(
                        'inline-flex items-center gap-1 hover:text-ink',
                        sortField === col.key && 'text-primary'
                      )}
                    >
                      <span>{col.label}</span>
                      <ArrowUpDown
                        className={cn(
                          'h-3.5 w-3.5',
                          sortField === col.key && sortDirection === 'desc'
                            ? 'text-primary'
                            : 'opacity-60'
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border bg-surface">
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                className="transition-colors hover:bg-background/50"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3.5 align-middle text-sm text-ink',
                      col.align === 'right' && 'text-right',
                      col.cellClassName
                    )}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
