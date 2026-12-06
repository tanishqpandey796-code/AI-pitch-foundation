import { useMemo, useState } from 'react';
import { ShieldCheck, Star, Eye } from 'lucide-react';
import { Badge, Button, LoadingSpinner, PageHeader } from '@/components/common';
import {
  DataTable,
  EmptyState,
  Pagination,
  SearchInput,
  StatusBadge,
  TableFilters,
  VerificationModal,
  WorkerDetailsModal,
} from '@/components/admin';
import { useAdmin } from '@/context/AdminContext';
import { buildInitialsAvatar } from '@/utils/avatars';
import { cn } from '@/utils/cn';

const FILTER_TABS = [
  { key: 'all', label: 'All Workers' },
  { key: 'pending', label: 'Pending Verification' },
  { key: 'verified', label: 'Verified' },
  { key: 'documents_requested', label: 'Docs Requested' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'suspended', label: 'Suspended' },
];

const PAGE_SIZE = 8;

export default function AdminWorkersPage() {
  const { workers, loading, moderateWorker } = useAdmin();

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedWorker, setSelectedWorker] = useState(null);
  const [verificationState, setVerificationState] = useState({
    worker: null,
    type: 'approve',
  });

  const filteredWorkers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return workers.filter((w) => {
      const accountStatus = w.user?.accountStatus || 'active';
      if (activeTab === 'suspended' && accountStatus !== 'suspended') return false;
      if (
        activeTab !== 'all' &&
        activeTab !== 'suspended' &&
        w.verificationStatus !== activeTab
      ) {
        return false;
      }
      if (!query) return true;
      return [
        w.user?.name,
        w.user?.email,
        w.profession,
        w.locationLabel,
      ]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(query));
    });
  }, [workers, activeTab, searchQuery]);

  const paginatedWorkers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredWorkers.slice(start, start + PAGE_SIZE);
  }, [filteredWorkers, currentPage]);

  const columns = [
    {
      key: 'name',
      label: 'Worker',
      render: (row) => {
        const user = row.user || {};
        return (
          <div className="flex items-center gap-3">
            <img
              src={
                user.avatarUrl ||
                buildInitialsAvatar(user.name || 'Worker', '#E6F8F6', '#0D9488')
              }
              alt={user.name || 'Worker'}
              className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
            />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{user.name || 'Worker'}</p>
              <p className="truncate text-xs text-ink-secondary">{row.profession}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'location',
      label: 'Area & Rate',
      render: (row) => (
        <div className="text-xs">
          <p className="font-medium text-ink">
            {row.locationLabel || row.serviceAreas?.[0] || 'Not set'}
          </p>
          <p className="text-ink-secondary">
            Rs. {Number(row.startingPrice ?? 0).toLocaleString()} ({row.pricingType || 'starting'})
          </p>
        </div>
      ),
    },
    {
      key: 'rating',
      label: 'Rating',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {Number(row.rating || 0).toFixed(1)} ({row.reviewsCount || 0})
        </span>
      ),
    },
    {
      key: 'verificationStatus',
      label: 'Verification',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={row.verificationStatus} />
          {row.user?.accountStatus === 'suspended' && (
            <StatusBadge status="suspended" />
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            leftIcon={Eye}
            onClick={() => setSelectedWorker(row)}
          >
            Inspect
          </Button>
          {row.verificationStatus !== 'verified' && (
            <Button
              size="sm"
              onClick={() =>
                setVerificationState({ worker: row, type: 'approve' })
              }
            >
              Approve
            </Button>
          )}
        </div>
      ),
    },
  ];

  if (loading && workers.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading worker directory..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Worker Management & Verification"
        description="Review applications, approve verified professionals, request details, or suspend accounts."
        badge={<Badge variant="secondary">{workers.length} Workers</Badge>}
      />

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveTab(tab.key);
              setCurrentPage(1);
            }}
            className={cn(
              'rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors',
              activeTab === tab.key
                ? 'bg-primary text-white'
                : 'border border-border bg-surface text-ink-secondary hover:text-ink'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <TableFilters>
        <SearchInput
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          placeholder="Search worker name, email, profession, area..."
          className="flex-1"
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={paginatedWorkers}
        keyExtractor={(row) => row._id}
        emptyState={
          <EmptyState
            icon={ShieldCheck}
            title="No matching workers"
            description="Adjust the verification tab or search query to locate worker profiles."
          />
        }
      />

      <Pagination
        currentPage={currentPage}
        totalItems={filteredWorkers.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      <WorkerDetailsModal
        worker={selectedWorker}
        isOpen={Boolean(selectedWorker)}
        onClose={() => setSelectedWorker(null)}
        onOpenVerificationAction={(worker, type) =>
          setVerificationState({ worker, type })
        }
      />

      <VerificationModal
        isOpen={Boolean(verificationState.worker)}
        onClose={() => setVerificationState({ worker: null, type: 'approve' })}
        worker={verificationState.worker}
        actionType={verificationState.type}
        onSubmit={moderateWorker}
      />
    </div>
  );
}
