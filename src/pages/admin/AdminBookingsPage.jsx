import { useMemo, useState } from 'react';
import { ClipboardList, Eye } from 'lucide-react';
import { Badge, Button, Input, PageHeader, Select } from '@/components/common';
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
import { ADMIN_BOOKING_TRANSITIONS } from '@/data/admin/bookings';
import { ADMIN_DEMO_NOTICE } from '@/data/admin/dashboardStats';
import { useAdmin } from '@/context/AdminContext';
import { cn } from '@/utils/cn';

const BOOKING_STATUS_TABS = [
  'All',
  'Pending',
  'Accepted',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

const PAGE_SIZE = 6;

/**
 * Admin Booking Management & Oversight (/admin/bookings).
 */
export default function AdminBookingsPage() {
  const { bookings, categories, updateBookingStatus } = useAdmin();

  const [statusTab, setStatusTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const categoryOptions = useMemo(
    () => [
      { value: '', label: 'All Categories' },
      ...categories.map((c) => ({ value: c.name, label: c.name })),
    ],
    [categories]
  );

  const filteredBookings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return bookings.filter((booking) => {
      if (statusTab !== 'All' && booking.bookingStatus !== statusTab) {
        return false;
      }
      if (categoryFilter && booking.serviceCategory !== categoryFilter) {
        return false;
      }
      if (dateFilter && booking.bookingDate !== dateFilter) {
        return false;
      }
      if (!query) return true;

      return [
        booking.id,
        booking.customerName,
        booking.workerName,
        booking.serviceTitle,
        booking.serviceCategory,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [bookings, statusTab, categoryFilter, dateFilter, searchQuery]);

  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredBookings.slice(start, start + PAGE_SIZE);
  }, [filteredBookings, currentPage]);

  const handleReset = () => {
    setStatusTab('All');
    setSearchQuery('');
    setDateFilter('');
    setCategoryFilter('');
    setCurrentPage(1);
  };

  const columns = [
    {
      key: 'id',
      label: 'Booking ID',
      render: (row) => (
        <div>
          <span className="font-bold text-primary">{row.id}</span>
          <p className="max-w-[170px] truncate text-xs text-ink-secondary">
            {row.serviceTitle}
          </p>
        </div>
      ),
    },
    {
      key: 'customerName',
      label: 'Customer',
      render: (row) => (
        <span className="whitespace-nowrap font-medium text-ink">
          {row.customerName}
        </span>
      ),
    },
    {
      key: 'workerName',
      label: 'Worker',
      render: (row) => (
        <span className="whitespace-nowrap text-ink">{row.workerName}</span>
      ),
    },
    {
      key: 'serviceCategory',
      label: 'Category',
      render: (row) => <Badge variant="neutral">{row.serviceCategory}</Badge>,
    },
    {
      key: 'bookingDate',
      label: 'Date',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-ink-secondary">
          {row.bookingDate}
        </span>
      ),
    },
    {
      key: 'estimatedPrice',
      label: 'Est. Price',
      render: (row) => (
        <span className="font-semibold text-ink">${row.estimatedPrice}</span>
      ),
    },
    {
      key: 'paymentStatus',
      label: 'Payment (Demo)',
      render: (row) => (
        <div className="text-xs">
          <p className="font-medium text-ink">{row.paymentStatus}</p>
          <p className="text-ink-secondary">{row.paymentMethod}</p>
        </div>
      ),
    },
    {
      key: 'bookingStatus',
      label: 'Status',
      render: (row) => <StatusBadge status={row.bookingStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => {
        const canCancel = (
          ADMIN_BOOKING_TRANSITIONS[row.bookingStatus] || []
        ).includes('Cancelled');

        return (
          <div className="flex items-center justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              leftIcon={Eye}
              onClick={() => setSelectedBooking(row)}
            >
              Details
            </Button>
            {canCancel && (
              <Button
                size="sm"
                variant="ghost"
                className="text-error hover:bg-error-light hover:text-error"
                onClick={() => setCancelTarget(row)}
              >
                Cancel
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking Management"
        description={ADMIN_DEMO_NOTICE}
        badge={<Badge variant="primary">{bookings.length} Bookings</Badge>}
      />

      {/* Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Booking status filters"
        className="flex flex-wrap gap-2"
      >
        {BOOKING_STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={statusTab === tab}
            onClick={() => {
              setStatusTab(tab);
              setCurrentPage(1);
            }}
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
        hasActiveFilters={Boolean(
          searchQuery || dateFilter || categoryFilter || statusTab !== 'All'
        )}
        onReset={handleReset}
      >
        <SearchInput
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          placeholder="Search booking ID, customer, or worker..."
          ariaLabel="Search bookings"
          className="sm:col-span-2"
        />
        <Select
          ariaLabel="Filter by service category"
          options={categoryOptions}
          value={categoryFilter}
          onChange={(event) => {
            setCategoryFilter(event.target.value);
            setCurrentPage(1);
          }}
        />
        <Input
          type="date"
          aria-label="Filter by booking date"
          value={dateFilter}
          onChange={(event) => {
            setDateFilter(event.target.value);
            setCurrentPage(1);
          }}
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={paginatedBookings}
        emptyState={
          <EmptyState
            icon={ClipboardList}
            title="No matching bookings"
            description="No bookings matched your selected status, category, or date."
            actionLabel="Reset Filters"
            onAction={handleReset}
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
        onTransition={updateBookingStatus}
        onRequestCancel={setCancelTarget}
      />

      <ConfirmationModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Administrative Booking Cancellation"
        description={
          cancelTarget
            ? `${cancelTarget.id} — ${cancelTarget.serviceTitle}`
            : ''
        }
        message="Cancelling updates the booking status to Cancelled and records the administrative reason in the timeline."
        confirmLabel="Confirm Cancellation"
        confirmVariant="danger"
        requireReason
        reasonLabel="Cancellation Reason"
        reasonPlaceholder="Specify why this booking is being cancelled..."
        onConfirm={(reason) =>
          updateBookingStatus(cancelTarget.id, 'Cancelled', reason)
        }
      />
    </div>
  );
}
