import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, Search, SlidersHorizontal, Users } from 'lucide-react';
import { DEFAULT_SERVICE_AREAS, useCustomer } from '../../context/CustomerContext';
import { searchWorkers } from '../../services/workerService';
import { getApiErrorMessage } from '../../services/api';
import { Button, EmptyState, LoadingSpinner } from '../../components/common';
import WorkerCard from '../../components/customer/WorkerCard';
import WorkerDetailModal from '../../components/customer/WorkerDetailModal';

export default function CustomerWorkersPage() {
  const {
    categories,
    workers: initialWorkers,
    selectedLocation,
    loading: contextLoading,
    openBookingModal,
  } = useCustomer();

  const [workers, setWorkers] = useState(initialWorkers);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedArea, setSelectedArea] = useState(selectedLocation || 'All Areas');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');
  const [selectedWorker, setSelectedWorker] = useState(null);

  useEffect(() => {
    setSelectedArea(selectedLocation || 'All Areas');
  }, [selectedLocation]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setFetching(true);
      setError('');
      try {
        const params = {
          limit: 50,
          sort: sortBy,
        };
        if (searchQuery.trim()) params.q = searchQuery.trim();
        if (selectedCategory !== 'all') params.category = selectedCategory;
        if (selectedArea && selectedArea !== 'All Areas') params.location = selectedArea;
        if (availableOnly) params.availableOnly = true;

        const { items } = await searchWorkers(params);
        if (active) setWorkers(items);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load workers.'));
      } finally {
        if (active) setFetching(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedCategory, selectedArea, availableOnly, sortBy]);

  const areaOptions = useMemo(() => {
    const fromWorkers = workers.flatMap((w) => w.serviceAreas || []);
    return Array.from(new Set(['All Areas', ...DEFAULT_SERVICE_AREAS, ...fromWorkers]));
  }, [workers]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedArea('All Areas');
    setAvailableOnly(false);
    setSortBy('rating');
  };

  const isLoading = (contextLoading || fetching) && workers.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Find Workers</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Compare verified specialists by skill, area, rating, and starting rates.
          </p>
        </div>
        <span className="text-sm font-medium text-[#64748B]">
          {fetching ? 'Updating results...' : `${workers.length} verified pros found`}
        </span>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Reset Filters
          </Button>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-2xl border border-[#E5EAF1] bg-white p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, skill, profession..."
              className="w-full rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] py-2 pl-9 pr-3 text-sm text-[#172033] focus:border-[#173B68] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:bg-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:bg-white focus:outline-none"
          >
            {areaOptions.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:bg-white focus:outline-none"
          >
            <option value="rating">Highest Rated</option>
            <option value="price_asc">Lowest Starting Price</option>
            <option value="experience">Most Experienced</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5EAF1] pt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#172033]">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="h-4 w-4 rounded border-[#E5EAF1] text-[#173B68] focus:ring-[#173B68]"
            />
            <span>Available right now only</span>
          </label>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#173B68] hover:text-[#14B8A6]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Clear All Filters
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-16">
          <LoadingSpinner size="lg" text="Searching verified professionals..." />
        </div>
      ) : workers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching workers found"
          description="Try broadening your area or clearing category and availability filters."
          action={
            <Button variant="outline" onClick={resetFilters}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {workers.map((worker) => (
            <WorkerCard
              key={worker._id}
              worker={worker}
              onViewDetails={(w) => setSelectedWorker(w)}
              onBookNow={(w) =>
                openBookingModal({
                  workerId: w._id,
                  categoryId: w.categories?.[0]?._id || w.categories?.[0] || '',
                })
              }
            />
          ))}
        </div>
      )}

      {selectedWorker && (
        <WorkerDetailModal
          worker={selectedWorker}
          isOpen={Boolean(selectedWorker)}
          onClose={() => setSelectedWorker(null)}
          onBook={(w) => {
            setSelectedWorker(null);
            openBookingModal({
              workerId: w._id,
              categoryId: w.categories?.[0]?._id || w.categories?.[0] || '',
            });
          }}
        />
      )}
    </div>
  );
}
