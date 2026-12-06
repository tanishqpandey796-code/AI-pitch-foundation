import { useMemo, useState } from 'react';
import { BarChart3, Eye } from 'lucide-react';
import { Badge, Button, PageHeader } from '@/components/common';
import {
  DataTable,
  EmptyState,
  ReportDetailsModal,
  SearchInput,
  StatusBadge,
  TableFilters,
} from '@/components/admin';
import { ADMIN_DEMO_NOTICE } from '@/data/admin/dashboardStats';
import { useAdmin } from '@/context/AdminContext';
import { cn } from '@/utils/cn';

const REPORT_TABS = ['All', 'Open', 'Under Review', 'Resolved', 'Rejected'];

/**
 * Admin Reports & Complaints Management (/admin/reports).
 */
export default function AdminReportsPage() {
  const { reports, updateReport } = useAdmin();

  const [statusTab, setStatusTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);

  const filteredReports = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return reports.filter((report) => {
      if (statusTab !== 'All' && report.status !== statusTab) return false;
      if (!query) return true;
      return [
        report.id,
        report.bookingRef,
        report.customerName,
        report.workerName,
        report.category,
        report.description,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [reports, statusTab, searchQuery]);

  const handleReset = () => {
    setStatusTab('All');
    setSearchQuery('');
  };

  const columns = [
    {
      key: 'id',
      label: 'Report ID',
      render: (row) => (
        <div>
          <span className="font-bold text-primary">{row.id}</span>
          <p className="text-xs text-ink-secondary">Ref: {row.bookingRef}</p>
        </div>
      ),
    },
    {
      key: 'customerName',
      label: 'Customer',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.customerName}</p>
          <p className="text-xs text-ink-secondary">{row.customerId}</p>
        </div>
      ),
    },
    {
      key: 'workerName',
      label: 'Worker',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.workerName}</p>
          <p className="text-xs text-ink-secondary">{row.workerId}</p>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Complaint',
      render: (row) => (
        <div className="max-w-xs">
          <Badge variant="neutral">{row.category}</Badge>
          <p className="mt-1 line-clamp-1 text-xs text-ink-secondary">
            {row.description}
          </p>
        </div>
      ),
    },
    {
      key: 'dateSubmitted',
      label: 'Submitted',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-ink-secondary">
          {row.dateSubmitted}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          leftIcon={Eye}
          onClick={() => setSelectedReport(row)}
        >
          Review
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Complaints"
        description={ADMIN_DEMO_NOTICE}
        badge={
          <Badge variant="error" dot>
            {reports.filter((r) => r.status === 'Open').length} Open
          </Badge>
        }
      />

      <div
        role="tablist"
        aria-label="Report status filters"
        className="flex flex-wrap gap-2"
      >
        {REPORT_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={statusTab === tab}
            onClick={() => setStatusTab(tab)}
            className={cn(
              'min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
              statusTab === tab
                ? 'border-primary bg-primary text-white shadow-sm'
                : 'border-border bg-surface text-ink-secondary hover:bg-background hover:text-ink'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <TableFilters
        hasActiveFilters={Boolean(searchQuery || statusTab !== 'All')}
        onReset={handleReset}
      >
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search report ID, booking ref, customer, or worker..."
          ariaLabel="Search reports"
          className="sm:col-span-2 lg:col-span-3"
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={filteredReports}
        emptyState={
          <EmptyState
            icon={BarChart3}
            title="No reports found"
            description="No complaint reports match your current filter or search."
            actionLabel="Reset Filters"
            onAction={handleReset}
          />
        }
      />

      <ReportDetailsModal
        report={selectedReport}
        isOpen={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        onSave={updateReport}
      />
    </div>
  );
}
