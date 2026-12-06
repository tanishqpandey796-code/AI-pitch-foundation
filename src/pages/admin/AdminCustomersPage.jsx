import { useMemo, useState } from 'react';
import { Users, Eye } from 'lucide-react';
import { Badge, Button, PageHeader, Select } from '@/components/common';
import {
  ConfirmationModal,
  CustomerDetailsModal,
  DataTable,
  EmptyState,
  Pagination,
  SearchInput,
  StatusBadge,
  TableFilters,
} from '@/components/admin';
import { ADMIN_DEMO_NOTICE } from '@/data/admin/dashboardStats';
import { useAdmin } from '@/context/AdminContext';

const STATUS_OPTIONS = [
  { value: '', label: 'All Account Statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

const PAGE_SIZE = 6;

/**
 * Admin Customer Management (/admin/customers).
 */
export default function AdminCustomersPage() {
  const { customers, toggleCustomerStatus } = useAdmin();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortField, setSortField] = useState('registrationDate');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = customers.filter((customer) => {
      if (statusFilter && customer.accountStatus !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return [customer.id, customer.name, customer.email, customer.location]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });

    return [...list].sort((a, b) => {
      const dir = sortDirection === 'asc' ? 1 : -1;
      if (sortField === 'totalBookings') {
        return (a.totalBookings - b.totalBookings) * dir;
      }
      return String(a[sortField]).localeCompare(String(b[sortField])) * dir;
    });
  }, [customers, searchQuery, statusFilter, sortField, sortDirection]);

  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCustomers.slice(start, start + PAGE_SIZE);
  }, [filteredCustomers, currentPage]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('');
    setCurrentPage(1);
  };

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.photo}
            alt={row.name}
            className="h-9 w-9 shrink-0 rounded-lg border border-border object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{row.name}</p>
            <p className="text-xs text-ink-secondary">{row.id}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      render: (row) => (
        <span className="text-xs text-ink-secondary">{row.email}</span>
      ),
    },
    {
      key: 'mobile',
      label: 'Mobile Number',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-ink-secondary">
          {row.mobile}
        </span>
      ),
    },
    {
      key: 'registrationDate',
      label: 'Registered',
      sortable: true,
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-ink-secondary">
          {row.registrationDate}
        </span>
      ),
    },
    {
      key: 'totalBookings',
      label: 'Bookings',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-ink">{row.totalBookings}</span>
      ),
    },
    {
      key: 'accountStatus',
      label: 'Status',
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
            onClick={() => setSelectedCustomer(row)}
          >
            View
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className={
              row.accountStatus === 'Active'
                ? 'text-error hover:bg-error-light hover:text-error'
                : 'text-success hover:bg-success-light hover:text-success'
            }
            onClick={() => setToggleTarget(row)}
          >
            {row.accountStatus === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Management"
        description={ADMIN_DEMO_NOTICE}
        badge={<Badge variant="primary">{customers.length} Customers</Badge>}
      />

      <TableFilters
        hasActiveFilters={Boolean(searchQuery || statusFilter)}
        onReset={handleReset}
      >
        <SearchInput
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          placeholder="Search name, ID, email, or area..."
          ariaLabel="Search customers"
          className="sm:col-span-2"
        />
        <Select
          ariaLabel="Filter by account status"
          options={STATUS_OPTIONS}
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setCurrentPage(1);
          }}
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={paginatedCustomers}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        emptyState={
          <EmptyState
            icon={Users}
            title="No matching customers"
            description="Adjust your search query or account status filter."
            actionLabel="Reset Filters"
            onAction={handleReset}
          />
        }
      />

      <Pagination
        currentPage={currentPage}
        totalItems={filteredCustomers.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      <CustomerDetailsModal
        customer={selectedCustomer}
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        onToggleStatus={setToggleTarget}
      />

      <ConfirmationModal
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        title={
          toggleTarget?.accountStatus === 'Active'
            ? 'Deactivate Customer Account'
            : 'Activate Customer Account'
        }
        description={
          toggleTarget ? `${toggleTarget.name} (${toggleTarget.id})` : ''
        }
        message={
          toggleTarget?.accountStatus === 'Active'
            ? 'Deactivating pauses new booking access in this local demo state. Historical records remain preserved.'
            : 'Reactivating restores this demo customer account to Active status.'
        }
        confirmLabel={
          toggleTarget?.accountStatus === 'Active'
            ? 'Confirm Deactivate'
            : 'Confirm Activate'
        }
        confirmVariant={
          toggleTarget?.accountStatus === 'Active' ? 'danger' : 'primary'
        }
        onConfirm={() => toggleCustomerStatus(toggleTarget.id)}
      />
    </div>
  );
}
