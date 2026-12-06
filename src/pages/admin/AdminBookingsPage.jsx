import { useMemo, useState } from 'react';
import { ClipboardList, Eye } from 'lucide-react';
import { Badge, Button, Input, LoadingSpinner, PageHeader, Select } from '@/components/common';
import {
  BookingDetailsModal,
  ConfirmationModal,
  DataTable,
  EmptyState,
  Pagination,
  SearchInput,
  StatusBadge,
  TableFilters,
} from '@/components/admin';
import { useAdmin } from '@/context/AdminContext';
import { formatBookingStatus } from '@/utils/statusFormat';
import { cn } from '@/utils/cn';

const BOOKING_STATUS_TABS = [
  'ALL',
  'PENDING',
  'ACCEPTED',
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'REJECTED',
];

const PAGE_SIZE = 8;

export default function AdminBookingsPage() {
  const { bookings, categories, loading, cancelBooking } = useAdmin();

  const [statusTab, setStatusTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const categoryOptions = useMemo(
    () => [
      { value: '', label: 'All Categories' },
      ...categories.map((c) => ({ value: c._id, label: c.name })),
    ],
    [categories]
  );

  const filteredBookings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusTab !== 'ALL' && b.status !== statusTab) return false;
      if (categoryFilter && (b.category?._id || b.category) !== categoryFilter) {
        return false;
      }
      if (dateFilter) {
        const scheduledIso = b.scheduledDate
          ? new Date(b.scheduledDate).toISOString().slice(0, 10)
          : '';
        if (scheduledIso !== dateFilter) return false;
      }
      if (!query) return true;
      return [
        b.bookingCode,
        b.serviceTitle,
        b.customer?.name,
        b.worker?.name,
        b.category?.name,
      ]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(query));
    });
  }, [bookings, statusTab, categoryFilter, dateFilter, searchQuery]);

  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredBookings.slice(start, start + PAGE_SIZE);
  }, [filteredBookings, currentPage]);

  const columns = [
    {
      key: 'bookingCode',
      label: 'Booking',
      render: (row) => (
        <div>
          <span className="text-xs font-bold text-primary">{row.bookingCode}</span>
          <p className="text-sm font-semibold text-ink">{row.serviceTitle}</p>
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
      key: 'schedule',
      label: 'Schedule',
      render: (row) => (
        <div className="text-xs">
          <p className="font-medium text-ink">
            {row.scheduledDate
              ? new Date(row.scheduledDate).toLocaleDateString()
              : 'TBD'}
          </p>
          <p className="text-ink-secondary">{row.timeSlot}</p>
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Amount',
      render: (row) => (
        <span className="font-semibold text-ink">
          Rs. {Number(row.finalPrice ?? row.estimatedPrice ?? 0).toLocaleString()}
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
          onClick={() => setSelectedBooking(row)}
        >
          Inspect
        </Button>
      ),
    },
  ];

  if (loading && bookings.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading platform bookings..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings Oversight"
        description="Monitor live bookings across all statuses and cancel problematic jobs with audit reasons."
        badge={<Badge variant="primary">{bookings.length} Bookings</Badge>}
      />

      <div className="flex flex-wrap gap-2">
        {BOOKING_STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setStatusTab(tab);
              setCurrentPage(1);
            }}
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
          onChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          placeholder="Search booking code, service, customer, worker..."
          className="flex-1"
        />
        <Select
          options={categoryOptions}
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full sm:w-48"
        />
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full sm:w-44"
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={paginatedBookings}
        keyExtractor={(row) => row._id}
        emptyState={
          <EmptyState
            icon={ClipboardList}
            title="No matching bookings"
            description="Adjust status, date, or category filters to view bookings."
          />
        }
      />

      <Pagination
        currentPage={currentPage}
        totalItems={filteredBookings.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      <BookingDetailsModal
        booking={selectedBooking}
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        onRequestCancel={(booking) => setCancelTarget(booking)}
      />

      <ConfirmationModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={`Cancel Booking ${cancelTarget?.bookingCode || ''}`}
        description="Administrative cancellation records a mandatory reason and notifies stakeholders."
        confirmLabel="Cancel Booking"
        confirmVariant="danger"
        requireReason
        reasonLabel="Administrative Cancellation Reason"
        onConfirm={(reason) => cancelBooking(cancelTarget._id, reason)}
      />
    </div>
  );
}
