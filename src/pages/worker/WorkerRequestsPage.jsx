import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, AlertTriangle, ArrowRight } from 'lucide-react';
import { Badge, Button, Card, LoadingSpinner, PageHeader } from '@/components/common';
import {
  BookingDetailModal,
  BookingRequestCard,
  EmptyState,
  RejectionModal,
} from '@/components/worker';
import { useWorker } from '@/context/WorkerContext';
import { cn } from '@/utils/cn';

export default function WorkerRequestsPage() {
  const {
    requests,
    isAvailable,
    loading,
    setAvailabilityStatus,
    acceptRequest,
    rejectRequest,
  } = useWorker();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [detailRequest, setDetailRequest] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [busyId, setBusyId] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(requests.map((r) => r.category?.name).filter(Boolean))
    );
    return ['All', ...unique];
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (categoryFilter === 'All') return requests;
    return requests.filter((r) => r.category?.name === categoryFilter);
  }, [requests, categoryFilter]);

  const handleAccept = async (requestId) => {
    setBusyId(requestId);
    try {
      await acceptRequest(requestId);
    } finally {
      setBusyId('');
    }
  };

  if (loading && requests.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading pending booking requests..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking Requests"
        description="Accept or reject incoming direct booking requests from customers."
        badge={
          <Badge variant="secondary" dot>
            {requests.length} Pending
          </Badge>
        }
        actions={
          <Link to="/worker/bookings">
            <Button variant="outline" rightIcon={ArrowRight}>
              My Bookings
            </Button>
          </Link>
        }
      />

      {!isAvailable && (
        <Card className="border-amber-200 bg-amber-50/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-ink">
                  You are currently marked Unavailable (Offline)
                </p>
                <p className="text-xs text-ink-secondary">
                  Turn your status online to receive new customer booking requests.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => setAvailabilityStatus(true)}
            >
              Go Online Now
            </Button>
          </div>
        </Card>
      )}

      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
                categoryFilter === cat
                  ? 'bg-primary text-white'
                  : 'border border-border bg-surface text-ink-secondary hover:text-ink'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filteredRequests.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No pending booking requests"
          description="You're all caught up. New customer requests will show up here as soon as they arrive."
        />
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((request) => (
            <BookingRequestCard
              key={request._id}
              request={request}
              busy={busyId === request._id}
              onAccept={handleAccept}
              onReject={(r) => setRejectTarget(r)}
              onViewDetails={(r) => setDetailRequest(r)}
            />
          ))}
        </div>
      )}

      <BookingDetailModal
        item={detailRequest}
        isOpen={Boolean(detailRequest)}
        onClose={() => setDetailRequest(null)}
        onAcceptRequest={handleAccept}
        onRejectRequest={(r) => setRejectTarget(r)}
      />

      <RejectionModal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        target={rejectTarget}
        mode="reject"
        onConfirm={rejectRequest}
      />
    </div>
  );
}
