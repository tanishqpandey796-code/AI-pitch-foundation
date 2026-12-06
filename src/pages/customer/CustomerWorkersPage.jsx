import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ShieldCheck, CalendarPlus } from 'lucide-react';
import { Badge, Button, Card, PageHeader, Select } from '@/components/common';
import { WorkerCard, WorkerDetailModal } from '@/components/customer';
import {
  MOCK_WORKERS,
  SERVICE_CATEGORIES,
  SERVICE_LOCATIONS,
} from '@/data/customerMockData';
import { useCustomer } from '@/context/CustomerContext';

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Sort: Recommended' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price_asc', label: 'Lowest Starting Price' },
  { value: 'experience', label: 'Most Experienced' },
];

/**
 * Find Workers directory with keyword search, category/skill filtering,
 * area filtering, sorting, profile inspection, and direct booking.
 */
export default function CustomerWorkersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openBookingModal } = useCustomer();

  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get('q') || ''
  );
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get('category') || ''
  );
  const [selectedArea, setSelectedArea] = useState('');
  const [sortBy, setSortBy] = useState('recommended');
  const [activeWorker, setActiveWorker] = useState(null);

  useEffect(() => {
    const paramCat = searchParams.get('category') || '';
    const paramQ = searchParams.get('q') || '';
    setSelectedCategory(paramCat);
    setSearchQuery(paramQ);
  }, [searchParams]);

  const updateFiltersInUrl = (nextCategory, nextQuery) => {
    const nextParams = new URLSearchParams();
    if (nextCategory) nextParams.set('category', nextCategory);
    if (nextQuery.trim()) nextParams.set('q', nextQuery.trim());
    setSearchParams(nextParams, { replace: true });
  };

  const categoryOptions = [
    { value: '', label: 'All Categories / Skills' },
    ...SERVICE_CATEGORIES.map((c) => ({ value: c.name, label: c.name })),
  ];

  const locationOptions = [
    { value: '', label: 'All Service Areas' },
    ...SERVICE_LOCATIONS,
  ];

  const filteredWorkers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = MOCK_WORKERS.filter((worker) => {
      if (selectedCategory && worker.category !== selectedCategory) {
        return false;
      }
      if (selectedArea && worker.location !== selectedArea) {
        return false;
      }
      if (!query) return true;

      const haystack = [
        worker.name,
        worker.profession,
        worker.category,
        worker.bio,
        ...worker.skills,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.startingPrice - b.startingPrice);
    }
    if (sortBy === 'experience') {
      return [...list].sort((a, b) => b.experienceYears - a.experienceYears);
    }
    return list;
  }, [searchQuery, selectedCategory, selectedArea, sortBy]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedArea('');
    setSortBy('recommended');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Find Workers"
        description="Search verified independent professionals by trade, skill, rating, and starting rate."
        badge={
          <Badge variant="success" className="gap-1">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {filteredWorkers.length} Verified Pros
          </Badge>
        }
        actions={
          <Button
            variant="primary"
            leftIcon={CalendarPlus}
            onClick={() =>
              openBookingModal({
                category: selectedCategory || 'Electrician',
              })
            }
          >
            Quick Book
          </Button>
        }
      />

      {/* Search and Filter Controls */}
      <Card padding="sm">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => {
                const value = event.target.value;
                setSearchQuery(value);
                updateFiltersInUrl(selectedCategory, value);
              }}
              aria-label="Search workers by name or skill"
              placeholder="Search name, skill, or trade (e.g. EV Charger, Leak)..."
              className="min-h-[42px] w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-ink placeholder:text-ink-secondary/75 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="md:col-span-3">
            <Select
              aria-label="Filter by category or skill"
              options={categoryOptions}
              value={selectedCategory}
              onChange={(event) => {
                const value = event.target.value;
                setSelectedCategory(value);
                updateFiltersInUrl(value, searchQuery);
              }}
            />
          </div>

          <div className="md:col-span-2">
            <Select
              aria-label="Filter by service area"
              options={locationOptions}
              value={selectedArea}
              onChange={(event) => setSelectedArea(event.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <Select
              aria-label="Sort professionals"
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Worker Cards Grid */}
      {filteredWorkers.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-base font-semibold text-ink">
            No professionals match your filters
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Try clearing the category or search keywords to browse all verified
            workers.
          </p>
          <div className="mt-4 flex justify-center">
            <Button variant="outline" onClick={handleReset}>
              Clear All Filters
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredWorkers.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              onViewDetails={setActiveWorker}
              onBookNow={(selected) =>
                openBookingModal({
                  category: selected.category,
                  workerId: selected.id,
                  serviceTitle: `${selected.category} Visit with ${selected.name}`,
                })
              }
            />
          ))}
        </div>
      )}

      <WorkerDetailModal
        worker={activeWorker}
        isOpen={Boolean(activeWorker)}
        onClose={() => setActiveWorker(null)}
        onBook={(selected) =>
          openBookingModal({
            category: selected.category,
            workerId: selected.id,
            serviceTitle: `${selected.category} Visit with ${selected.name}`,
          })
        }
      />
    </div>
  );
}
