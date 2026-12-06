import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Inbox, AlertTriangle, ArrowRight } from 'lucide-react';
import { Badge, Button, Card, Modal, PageHeader } from '@/components/common';
import {
  BookingDetailModal,
  BookingRequestCard,
  EmptyState,
  RejectionModal,
} from '@/components/worker';
import { DEMO_DATA_NOTICE } from '@/data/workerBookings';
import { useWorker } from '@/context/WorkerContext';
import { cn } from '@/utils/cn';

/**
 * Worker Booking Requests page (/worker/requests):
 * Review new requests, inspect optional attachments, accept (Pending -> Accepted -> Confirmed),
 * or reject with a required reason.
 */
export default function WorkerRequestsPage() {
  const navigate = useNavigate();
  const {
    requests,
    isAvailable,
    setAvailabilityStatus,
    acceptRequest,
    rejectRequest,
  } = useWorker();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [detailRequest, setDetailRequest] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [attachmentPreview, setAttachmentPreview] = useState(null);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(requests.map((r) => r.serviceCategory))
    );
    return ['All', ...unique];
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (categoryFilter === 'All') return requests;
    return requests.filter((r) => r.serviceCategory === categoryFilter);
  }, [requests, categoryFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking Requests"
        description={DEMO_DATA_NOTICE}
        badge={
          <Badge variant="secondary" dot>
            {requests.length} Pending
          </Badge>
        }
        actions={
          <Button
            as={Link}
            to="/worker/bookings"
            variant="outline"
            rightIcon={ArrowRight}
          >
            Go to My Bookings
          </Button>
        }
      />

      {!isAvailable && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-ink-secondary"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-ink">
                You are currently marked Unavailable (Offline)
              </p>
              <p className="text-xs text-ink-secondary">
                Unavailable workers do not receive new booking requests. You can
                still respond to existing pending items below.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="primary"
            onClick={() => setAvailabilityStatus(true)}
          >
            Go Available
          </Button>
        </div>
      )}

      {requests.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors',
                categoryFilter === cat
                  ? 'border-primary bg-primary text-white shadow-sm'
                  : 'border-border bg-surface text-ink-secondary hover:bg-background hover:text-ink'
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
          description={
            requests.length === 0
              ? 'New direct booking requests from local customers will appear here. Accepted requests move to My Bookings.'
              : 'No requests match the selected category filter.'
          }
          actionLabel={
            requests.length === 0 ? 'View Confirmed Bookings' : 'Show All Requests'
          }
          onAction={
            requests.length === 0
              ? () => navigate('/worker/bookings')
              : () => setCategoryFilter('All')
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => (
            <BookingRequestCard
              key={req.id}
              request={req}
              onAccept={acceptRequest}
              onReject={setRejectTarget}
              onViewDetails={setDetailRequest}
              onPreviewAttachment={setAttachmentPreview}
            />
          ))}
        </div>
      )}

      <BookingDetailModal
        item={detailRequest}
        isOpen={Boolean(detailRequest)}
        onClose={() => setDetailRequest(null)}
        onAcceptRequest={acceptRequest}
        onRejectRequest={setRejectTarget}
      />

      <RejectionModal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        target={rejectTarget}
        mode="reject"
        onConfirm={rejectRequest}
      />

      <Modal
        isOpen={Boolean(attachmentPreview)}
        onClose={() => setAttachmentPreview(null)}
        title="Customer Attachment Preview"
        description={attachmentPreview?.caption || 'Demo attachment'}
        size="md"
        footer={
          <Button variant="outline" onClick={() => setAttachmentPreview(null)}>
            Close
          </Button>
        }
      >
        {attachmentPreview && (
          <Card padding="none" className="overflow-hidden bg-background">
            <img
              src={attachmentPreview.url}
              alt={attachmentPreview.caption}
              className="w-full object-contain"
            />
          </Card>
        )}
      </Modal>
    </div>
  );
}
