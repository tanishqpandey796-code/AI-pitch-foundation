import React, { useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, Search, Wrench } from 'lucide-react';
import { useCustomer } from '../../context/CustomerContext';
import { Button, EmptyState, LoadingSpinner } from '../../components/common';
import ServiceCategoryCard from '../../components/customer/ServiceCategoryCard';

export default function CustomerServicesPage() {
  const { categories, loading, error, reloadCustomerData, openBookingModal } = useCustomer();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all');

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories.filter((category) => {
      if (filterMode === 'active' && category.isActive === false) return false;
      if (!q) return true;
      const inName = category.name?.toLowerCase().includes(q);
      const inDesc = category.description?.toLowerCase().includes(q);
      const inTags = Array.isArray(category.popularTags)
        ? category.popularTags.some((tag) => tag.toLowerCase().includes(q))
        : false;
      return inName || inDesc || inTags;
    });
  }, [categories, searchQuery, filterMode]);

  if (loading && categories.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading service categories..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Browse Services</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Explore verified home and technical service categories with clear starting rates.
          </p>
        </div>
        <Button onClick={() => openBookingModal()}>Book Custom Request</Button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={reloadCustomerData}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search plumbing, AC repair, painting, tags..."
            className="w-full rounded-xl border border-[#E5EAF1] bg-white py-2.5 pl-9 pr-4 text-sm text-[#172033] placeholder-[#64748B] focus:border-[#173B68] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              filterMode === 'all'
                ? 'bg-[#173B68] text-white'
                : 'border border-[#E5EAF1] bg-white text-[#64748B] hover:text-[#172033]'
            }`}
          >
            All ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('active')}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              filterMode === 'active'
                ? 'bg-[#173B68] text-white'
                : 'border border-[#E5EAF1] bg-white text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Active Only
          </button>
        </div>
      </div>

      {filteredCategories.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No matching services"
          description="Try clearing your search query or browse all categories."
          action={
            searchQuery ? (
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Reset Search
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => (
            <ServiceCategoryCard
              key={category._id}
              category={category}
              onQuickBook={(categoryId) => openBookingModal({ categoryId })}
              onTagClick={(categoryId, tag) =>
                openBookingModal({ categoryId, serviceTitle: tag })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
