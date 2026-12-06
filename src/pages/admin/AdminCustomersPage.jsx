import { useMemo, useState } from 'react';
import { Users, Eye } from 'lucide-react';
import { Badge, Button, LoadingSpinner, PageHeader, Select } from '@/components/common';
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
import { useAdmin } from '@/context/AdminContext';
import { buildInitialsAvatar } from '@/utils/avatars';

const STATUS_OPTIONS = [
  { value: '', label: 'All Account Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'suspended', label: 'Suspended' },
];

const PAGE_SIZE = 8;

export default function AdminCustomersPage() {
  const { customers, bookings, loading, toggleCustomerStatus } = useAdmin();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);

  const bookingsByCustomer = useMemo(() => {
    const map = new Map();
    bookings.forEach((b) => {
      const custId = b.customer?._id || b.customer;
      if (!custId) return;
      if (!map.has(custId)) map.set(custId, []);
      map.get(custId).push(b);
    });
    return map;
  }, [bookings]);

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = customers.filter((customer) => {
      if (statusFilter && customer.accountStatus !== statusFilter) return false;
      if (!query) return true;
      return [customer.name, customer.email, customer.phone]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(query));
    });

    return [...list].sort((a, b) => {
      let valA;
      let valB;
      if (sortField === 'totalBookings') {
        valA = (bookingsByCustomer.get(a._id) || []).length;
        valB = (bookingsByCustomer.get(b._id) || []).length;
      } else if (sortField === 'createdAt') {
        valA = new Date(a.createdAt || 0).getTime();
        valB = new Date(b.createdAt || 0).getTime();
      } else {
        valA = String(a[sortField] || '').toLowerCase();
        valB = String(b[sortField] || '').toLowerCase();
      }
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [customers, searchQuery, statusFilter, sortField, sortDirection, bookingsByCustomer]);

  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCustomers.slice(start, start + PAGE_SIZE);
  }, [filteredCustomers, currentPage]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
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
            src={
              row.avatarUrl ||
              buildInitialsAvatar(row.name, '#EBF1F8', '#173B68')
            }
            alt={row.name}
            className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{row.name}</p>
            <p className="truncate text-xs text-ink-secondary">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (row) => (
        <span className="text-xs text-ink-secondary">
          {row.phone || 'Not provided'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Registered',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-ink-secondary">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A'}
        </span>
      ),
    },
    {
      key: 'totalBookings',
      label: 'Bookings',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-ink">
          {(bookingsByCustomer.get(row._id) || []).length}
        </span>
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
            Inspect
          </Button>
          <Button
            size="sm"
            variant={row.accountStatus === 'active' ? 'ghost' : 'secondary'}
            className={
              row.accountStatus === 'active'
                ? 'text-error hover:bg-error-light'
                : ''
            }
            onClick={() => setToggleTarget(row)}
          >
            {row.accountStatus === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  if (loading && customers.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading registered customers..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Directory"
        description="Inspect registered customer accounts, booking history, and account access."
        badge={<Badge variant="primary">{customers.length} Customers</Badge>}
      />

      <TableFilters>
        <SearchInput
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          placeholder="Search customer name, email, phone..."
          className="flex-1"
        />
        <Select
          options={STATUS_OPTIONS}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full sm:w-52"
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={paginatedCustomers}
        keyExtractor={(row) => row._id}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        emptyState={
          <EmptyState
            icon={Users}
            title="No customers found"
            description="No customer records match your current search or filter criteria."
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
        bookings={selectedCustomer ? bookingsByCustomer.get(selectedCustomer._id) || [] : []}
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        onToggleStatus={(cust) => setToggleTarget(cust)}
      />

      <ConfirmationModal
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        title={
          toggleTarget?.accountStatus === 'active'
            ? 'Deactivate Customer Account'
            : 'Activate Customer Account'
        }
        message={
          toggleTarget
            ? `Are you sure you want to mark ${toggleTarget.name} as ${
                toggleTarget.accountStatus === 'active' ? 'inactive' : 'active'
              }?`
            : ''
        }
        confirmLabel={
          toggleTarget?.accountStatus === 'active' ? 'Deactivate' : 'Activate'
        }
        confirmVariant={
          toggleTarget?.accountStatus === 'active' ? 'danger' : 'primary'
        }
        onConfirm={() => toggleCustomerStatus(toggleTarget._id)}
      />
    </div>
  );
}
