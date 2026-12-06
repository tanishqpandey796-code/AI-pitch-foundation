import { useMemo, useState } from 'react';
import { ShieldCheck, Star, Eye } from 'lucide-react';
import { Badge, Button, PageHeader } from '@/components/common';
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
import { ADMIN_DEMO_NOTICE } from '@/data/admin/dashboardStats';
import { useAdmin } from '@/context/AdminContext';
import { cn } from '@/utils/cn';

const FILTER_TABS = [
  { key: 'all', label: 'All Workers' },
  { key: 'pending', label: 'Pending Verification' },
  { key: 'verified', label: 'Verified' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'suspended', label: 'Suspended' },
];

const PAGE_SIZE = 6;

/**
 * Admin Worker Management & Verification (/admin/workers).
 */
export default function AdminWorkersPage() {
  const {
    workers,
    approveWorker,
    rejectWorker,
    requestWorkerDocuments,
    suspendWorker,
    reactivateWorker,
  } = useAdmin();

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedWorker, setSelectedWorker] = useState(null);
  const [verificationAction, setVerificationAction] = useState(null);

  const filteredWorkers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return workers.filter((worker) => {
      if (
        activeTab === 'pending' &&
        worker.verificationStatus !== 'Pending Verification'
      ) {
        return false;
      }
      if (activeTab === 'verified' && worker.verificationStatus !== 'Verified') {
        return false;
      }
      if (activeTab === 'rejected' && worker.verificationStatus !== 'Rejected') {
        return false;
      }
      if (activeTab === 'suspended' && worker.accountStatus !== 'Suspended') {
        return false;
      }

      if (!query) return true;
      return [
        worker.id,
        worker.name,
        worker.profession,
        worker.serviceLocation,
        ...worker.skills,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [workers, activeTab, searchQuery]);

  const paginatedWorkers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredWorkers.slice(start, start + PAGE_SIZE);
  }, [filteredWorkers, currentPage]);

  const handleVerificationSubmit = (workerId, actionType, note) => {
    if (actionType === 'approve') approveWorker(workerId, note);
    if (actionType === 'reject') rejectWorker(workerId, note);
    if (actionType === 'docs') requestWorkerDocuments(workerId, note);
    if (actionType === 'suspend') suspendWorker(workerId, note);
    if (actionType === 'reactivate') reactivateWorker(workerId, note);
  };

  const handleReset = () => {
    setActiveTab('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const columns = [
    {
      key: 'name',
      label: 'Worker',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.photo}
            alt={row.name}
            className="h-9 w-9 shrink-0 rounded-lg border border-border object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{row.name}</p>
            <p className="truncate text-xs text-ink-secondary">
              {row.profession}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'skills',
      label: 'Skills',
      render: (row) => (
        <div className="flex max-w-[200px] flex-wrap gap-1">
          {row.skills.slice(0, 2).map((skill) => (
            <Badge key={skill} variant="neutral">
              {skill}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'experienceYears',
      label: 'Experience',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-ink-secondary">
          {row.experienceYears} yrs
        </span>
      ),
    },
    {
      key: 'serviceLocation',
      label: 'Location',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-ink-secondary">
          {row.serviceLocation}
        </span>
      ),
    },
    {
      key: 'rating',
      label: 'Rating / Jobs',
      render: (row) => (
        <div className="whitespace-nowrap text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-ink">
            <Star
              className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
              aria-hidden="true"
            />
            {row.rating.toFixed(1)}
          </span>
          <span className="ml-1.5 text-ink-secondary">
            ({row.completedJobs})
          </span>
        </div>
      ),
    },
    {
      key: 'verificationStatus',
      label: 'Verification',
      render: (row) => <StatusBadge status={row.verificationStatus} />,
    },
    {
      key: 'accountStatus',
      label: 'Account',
      render: (row) => <StatusBadge status={row.accountStatus} />,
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
          {row.verificationStatus === 'Pending Verification' && (
            <Button
              size="sm"
              variant="primary"
              onClick={() =>
                setVerificationAction({ worker: row, actionType: 'approve' })
              }
            >
              Approve
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Worker Management & Verification"
        description={ADMIN_DEMO_NOTICE}
        badge={
          <Badge variant="secondary" dot>
            {
              workers.filter(
                (w) => w.verificationStatus === 'Pending Verification'
              ).length
            }{' '}
            Pending Verification
          </Badge>
        }
      />

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Worker verification filters"
        className="flex flex-wrap gap-2"
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => {
              setActiveTab(tab.key);
              setCurrentPage(1);
            }}
            className={cn(
              'min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm',
              activeTab === tab.key
                ? 'border-primary bg-primary text-white shadow-sm'
                : 'border-border bg-surface text-ink-secondary hover:bg-background hover:text-ink'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <TableFilters
        hasActiveFilters={Boolean(searchQuery || activeTab !== 'all')}
        onReset={handleReset}
      >
        <SearchInput
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          placeholder="Search worker name, skill, or location..."
          ariaLabel="Search workers"
          className="sm:col-span-2 lg:col-span-3"
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={paginatedWorkers}
        emptyState={
          <EmptyState
            icon={ShieldCheck}
            title="No workers match your filter"
            description="Try switching verification tabs or clearing the search query."
            actionLabel="Reset Filters"
            onAction={handleReset}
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
        onOpenVerificationAction={(worker, actionType) =>
          setVerificationAction({ worker, actionType })
        }
      />

      <VerificationModal
        isOpen={Boolean(verificationAction)}
        onClose={() => setVerificationAction(null)}
        worker={verificationAction?.worker}
        actionType={verificationAction?.actionType}
        onSubmit={handleVerificationSubmit}
      />
    </div>
  );
}
