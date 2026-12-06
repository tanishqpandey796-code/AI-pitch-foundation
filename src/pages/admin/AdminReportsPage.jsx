import { useMemo, useState } from 'react';
import { BarChart3, Eye } from 'lucide-react';
import { Badge, Button, LoadingSpinner, PageHeader } from '@/components/common';
import {
  DataTable,
  EmptyState,
  ReportDetailsModal,
  SearchInput,
  StatusBadge,
  TableFilters,
} from '@/components/admin';
import { useAdmin } from '@/context/AdminContext';
import { formatBookingStatus } from '@/utils/statusFormat';
import { cn } from '@/utils/cn';

const REPORT_TABS = ['ALL', 'OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED'];

export default function AdminReportsPage() {
  const { reports, loading, updateReportStatus } = useAdmin();

  const [statusTab, setStatusTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);

  const filteredReports = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return reports.filter((report) => {
      if (statusTab !== 'ALL' && report.status !== statusTab) return false;
      if (!query) return true;
      return [
        report.reportCode,
        report.booking?.bookingCode,
        report.customer?.name,
        report.worker?.name,
        report.category,
        report.description,
      ]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(query));
    });
  }, [reports, statusTab, searchQuery]);

  const columns = [
    {
      key: 'reportCode',
      label: 'Report',
      render: (row) => (
        <div>
          <span className="text-xs font-bold text-primary">{row.reportCode}</span>
          <p className="text-sm font-semibold text-ink">{row.category}</p>
        </div>
      ),
    },
    {
      key: 'parties',
      label: 'Customer / Worker',
      render: (row) => (
        <div className="text-xs">
          <p className="font-medium text-ink">
            C: {row.customer?.name || 'Customer'}
          </p>
          <p className="text-ink-secondary">
            W: {row.worker?.name || 'Worker'}
          </p>
        </div>
      ),
    },
    {
      key: 'booking',
      label: 'Booking Ref',
      render: (row) => (
        <span className="text-xs font-medium text-ink">
          {row.booking?.bookingCode || 'N/A'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Submitted',
      render: (row) => (
        <span className="text-xs text-ink-secondary">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A'}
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

  if (loading && reports.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading reports and complaints..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Complaints"
        description="Investigate customer-submitted booking disputes, add admin notes, and resolve cases."
        badge={<Badge variant="primary">{reports.length} Reports</Badge>}
      />

      <div className="flex flex-wrap gap-2">
        {REPORT_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusTab(tab)}
            className={cn(
              'rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors',
              statusTab === tab
                ? 'bg-primary text-white'
                : 'border border-border bg-surface text-ink-secondary hover:text-ink'
            )}
          >
            {tab === 'ALL' ? 'All' : formatBookingStatus(tab)}
          </button>
        ))}
      </div>

      <TableFilters>
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search report code, booking ref, customer, worker, category..."
          className="flex-1"
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={filteredReports}
        keyExtractor={(row) => row._id}
        emptyState={
          <EmptyState
            icon={BarChart3}
            title="No reports found"
            description="Disputes and customer reports will appear here when submitted."
          />
        }
      />

      <ReportDetailsModal
        report={selectedReport}
        isOpen={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        onSave={updateReportStatus}
      />
    </div>
  );
}
