import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CalendarPlus } from 'lucide-react';
import { Badge, Button, Card, PageHeader } from '@/components/common';
import { ServiceCategoryCard } from '@/components/customer';
import { SERVICE_CATEGORIES } from '@/data/customerMockData';
import { useCustomer } from '@/context/CustomerContext';
import { cn } from '@/utils/cn';

/**
 * Browse Services page displaying all 12 service categories with search and tag filtering.
 */
export default function CustomerServicesPage() {
  const navigate = useNavigate();
  const { openBookingModal } = useCustomer();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all');

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return SERVICE_CATEGORIES.filter((category) => {
      if (filterMode === 'popular' && !category.popular) {
        return false;
      }
      if (!query) return true;

      const haystack = [
        category.name,
        category.description,
        ...category.popularTags,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [searchQuery, filterMode]);

  const handleTagClick = (categoryName, tag) => {
    navigate(
      `/customer/workers?category=${encodeURIComponent(categoryName)}&q=${encodeURIComponent(tag)}`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Browse Services"
        description="Explore all 12 verified local service categories with transparent starting rates."
        badge={
          <Badge variant="primary" dot>
            {SERVICE_CATEGORIES.length} Categories
          </Badge>
        }
        actions={
          <Button
            variant="primary"
            leftIcon={CalendarPlus}
            onClick={() => openBookingModal()}
          >
            Quick Book
          </Button>
        }
      />

      {/* Search and Popularity Filter */}
      <Card padding="sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search service categories"
              placeholder="Search categories or tasks (e.g. AC tune-up, wiring, lawn, caregiver)..."
              className="min-h-[42px] w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-ink placeholder:text-ink-secondary/75 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div
            role="group"
            aria-label="Category filter"
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background p-1"
          >
            {[
              { key: 'all', label: `All (${SERVICE_CATEGORIES.length})` },
              { key: 'popular', label: 'Popular' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterMode(tab.key)}
                className={cn(
                  'min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors',
                  filterMode === tab.key
                    ? 'bg-surface text-primary shadow-sm'
                    : 'text-ink-secondary hover:text-ink'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Responsive Category Grid */}
      {filteredCategories.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-base font-semibold text-ink">
            No matching service categories
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Try another keyword or clear your search filter to see all 12
            categories.
          </p>
          <div className="mt-4 flex justify-center">
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setFilterMode('all');
              }}
            >
              Reset Filters
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => (
            <ServiceCategoryCard
              key={category.id}
              category={category}
              onTagClick={handleTagClick}
              onQuickBook={(categoryName) =>
                openBookingModal({ category: categoryName })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
