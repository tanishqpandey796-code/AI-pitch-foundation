import { useCallback, useEffect, useState } from 'react';
import { CreditCard, Eye, RefreshCw } from 'lucide-react';
import { Badge, Button, LoadingSpinner, Modal, PageHeader } from '@/components/common';
import {
  DataTable,
  EmptyState,
  Pagination,
  SearchInput,
  StatusBadge,
  TableFilters,
} from '@/components/admin';
import { useAdmin } from '@/context/AdminContext';
import { listAdminPayments } from '@/services/adminService';
import { getApiErrorMessage } from '@/services/api';
import { formatPaymentMethod } from '@/utils/statusFormat';
import { cn } from '@/utils/cn';

const PAYMENT_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'CAPTURED', label: 'Captured' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'FAILED', label: 'Failed' },
  { key: 'CASH', label: 'Cash' },
  { key: 'RAZORPAY', label: 'Razorpay' },
];

const PAGE_SIZE = 10;

export default function AdminPaymentsPage() {
  const { confirmCashCollection, showFeedback } = useAdmin();

  const [activeTab, setActiveTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [payments, setPayments] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: PAGE_SIZE,
      };
      if (['CAPTURED', 'PENDING', 'FAILED'].includes(activeTab)) {
        params.status = activeTab;
      } else if (activeTab === 'CASH' || activeTab === 'RAZORPAY') {
        params.method = activeTab;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      const res = await listAdminPayments(params);
      setPayments(res?.items || []);
      setMeta(res?.meta || { total: 0, page: currentPage, limit: PAGE_SIZE });
    } catch (err) {
      showFeedback('error', getApiErrorMessage(err, 'Failed to load payment records.'));
    } finally {
      setLoading(false);
    }
  }, [activeTab, currentPage, searchQuery, showFeedback]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleConfirmCash = async (payment) => {
    setBusyId(payment._id);
    try {
      await confirmCashCollection(payment._id);
      await loadPayments();
      if (selectedPayment?._id === payment._id) {
        setSelectedPayment(null);
      }
    } finally {
      setBusyId('');
    }
  };

  const canMarkCashCollected = (row) =>
    row &&
    row.provider !== 'razorpay' &&
    row.method !== 'RAZORPAY' &&
    row.booking?.status === 'COMPLETED' &&
    !['CAPTURED', 'RECORDED', 'REFUNDED'].includes(row.status);

  const columns = [
    {
      key: 'booking',
      label: 'Booking',
      render: (row) => (
        <div>
          <span className="text-xs font-bold text-primary">
            {row.booking?.bookingCode || 'Booking'}
          </span>
          <p className="text-sm font-semibold text-ink">
            {row.booking?.serviceTitle || 'Service'}
          </p>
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
      key: 'method',
      label: 'Method',
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-ink">{formatPaymentMethod(row.method)}</p>
          <p className="font-mono text-[11px] text-ink-secondary">
            {row.razorpayPaymentId || row.razorpayOrderId || row.transactionRef || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (row) => (
        <span className="font-semibold text-ink">
          Rs. {Number(row.amount || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'date',
      label: 'Date',
      render: (row) => (
        <span className="text-xs text-ink-secondary">
          {new Date(row.paymentDate || row.createdAt).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          {canMarkCashCollected(row) && (
            <Button
              size="sm"
              variant="secondary"
              disabled={busyId === row._id}
              onClick={() => handleConfirmCash(row)}
            >
              {busyId === row._id ? 'Saving...' : 'Mark Cash'}
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            leftIcon={Eye}
            onClick={() => setSelectedPayment(row)}
          >
            Inspect
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments Monitoring"
        description="Track Razorpay online transactions, webhook verification states, and cash collections."
        badge={<Badge variant="primary">{meta.total || 0} Records</Badge>}
        actions={
          <Button
            size="sm"
            variant="outline"
            leftIcon={RefreshCw}
            onClick={loadPayments}
            disabled={loading}
          >
            Refresh
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {PAYMENT_TABS.map((tab) => (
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
          placeholder="Search booking code, Razorpay order ID, payment ID, receipt ref..."
          className="flex-1"
        />
      </TableFilters>

      {loading && payments.length === 0 ? (
        <div className="py-16">
          <LoadingSpinner size="lg" text="Loading payments..." />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={payments}
          keyExtractor={(row) => row._id}
          emptyState={
            <EmptyState
              icon={CreditCard}
              title="No payment records found"
              description="Adjust status or method filters to inspect transactions."
            />
          }
        />
      )}

      <Pagination
        currentPage={currentPage}
        totalItems={meta.total || 0}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      {selectedPayment && (
        <Modal
          isOpen={Boolean(selectedPayment)}
          onClose={() => setSelectedPayment(null)}
          title={`Payment ${selectedPayment.booking?.bookingCode || ''}`}
          description={`${selectedPayment.booking?.serviceTitle || 'Service'} • Transaction Inspection`}
          size="md"
          footer={
            <>
              <Button variant="outline" onClick={() => setSelectedPayment(null)}>
                Close
              </Button>
              {canMarkCashCollected(selectedPayment) && (
                <Button
                  variant="secondary"
                  disabled={busyId === selectedPayment._id}
                  onClick={() => handleConfirmCash(selectedPayment)}
                >
                  {busyId === selectedPayment._id ? 'Saving...' : 'Mark Cash Collected'}
                </Button>
              )}
            </>
          }
        >
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
              <div>
                <p className="text-xs text-ink-secondary">Amount</p>
                <p className="text-lg font-bold text-ink">
                  Rs. {Number(selectedPayment.amount || 0).toLocaleString()}
                </p>
              </div>
              <StatusBadge status={selectedPayment.status} />
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-surface p-4 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-ink-secondary">Method / Provider</span>
                <span className="font-semibold text-ink">
                  {formatPaymentMethod(selectedPayment.method)} ({selectedPayment.provider || 'manual'})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-secondary">Customer</span>
                <span className="font-medium text-ink">
                  {selectedPayment.customer?.name || 'Customer'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-secondary">Worker</span>
                <span className="font-medium text-ink">
                  {selectedPayment.worker?.name || 'Worker'}
                </span>
              </div>
              {selectedPayment.razorpayOrderId && (
                <div className="flex justify-between gap-2">
                  <span className="text-ink-secondary">Razorpay Order ID</span>
                  <span className="font-mono text-ink">
                    {selectedPayment.razorpayOrderId}
                  </span>
                </div>
              )}
              {selectedPayment.razorpayPaymentId && (
                <div className="flex justify-between gap-2">
                  <span className="text-ink-secondary">Razorpay Payment ID</span>
                  <span className="font-mono font-semibold text-ink">
                    {selectedPayment.razorpayPaymentId}
                  </span>
                </div>
              )}
              {selectedPayment.transactionRef && (
                <div className="flex justify-between gap-2">
                  <span className="text-ink-secondary">Receipt Reference</span>
                  <span className="font-mono text-ink">
                    {selectedPayment.transactionRef}
                  </span>
                </div>
              )}
              {selectedPayment.failureReason && (
                <div className="rounded-lg border border-error/25 bg-error-light px-3 py-2 text-error">
                  {selectedPayment.failureReason}
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
