import { useMemo, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { Badge, Button, LoadingSpinner, Modal, PageHeader } from '@/components/common';
import {
  BookingDetailModal,
  EmptyState,
  RejectionModal,
  WorkerBookingCard,
} from '@/components/worker';
import { useWorker } from '@/context/WorkerContext';
import { formatBookingStatus } from '@/utils/statusFormat';
import { cn } from '@/utils/cn';

const BOOKING_TABS = [
  'ALL',
  'ACCEPTED',
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'REJECTED',
];

export default function WorkerBookingsPage() {
  const { bookings, loading, transitionBookingStatus, confirmCashCollection } = useWorker();

  const [activeTab, setActiveTab] = useState('ALL');
  const [detailBooking, setDetailBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [completeTarget, setCompleteTarget] = useState(null);
  const [finalPriceInput, setFinalPriceInput] = useState('');
  const [busyId, setBusyId] = useState('');

  const tabCounts = useMemo(() => {
    const counts = { ALL: bookings.length };
    BOOKING_TABS.slice(1).forEach((tab) => {
      counts[tab] = bookings.filter((b) => b.status === tab).length;
    });
    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'ALL') return bookings;
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  const handleStart = async (id) => {
    setBusyId(id);
    try {
      await transitionBookingStatus(id, 'IN_PROGRESS');
    } finally {
      setBusyId('');
    }
  };

  const handleMarkCashCollected = async (booking) => {
    if (!booking?.payment?._id) return;
    setBusyId(booking._id);
    try {
      await confirmCashCollection(booking.payment._id);
    } finally {
      setBusyId('');
    }
  };

  const openCompletePrompt = (id) => {
    const found = bookings.find((b) => b._id === id);
    if (!found) return;
    setFinalPriceInput(String(found.estimatedPrice ?? ''));
    setCompleteTarget(found);
  };

  const handleConfirmComplete = async (e) => {
    e.preventDefault();
    if (!completeTarget) return;
    setBusyId(completeTarget._id);
    try {
      await transitionBookingStatus(
        completeTarget._id,
        'COMPLETED',
        finalPriceInput ? Number(finalPriceInput) : undefined
      );
      setCompleteTarget(null);
    } finally {
      setBusyId('');
    }
  };

  if (loading && bookings.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading worker bookings..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        description="Manage accepted, confirmed, in-progress, and completed customer bookings."
        badge={<Badge variant="primary">{bookings.length} Total</Badge>}
      />

      <div
        role="tablist"
        aria-label="Booking status tabs"
        className="flex flex-wrap gap-2"
      >
        {BOOKING_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors',
              activeTab === tab
                ? 'bg-primary text-white'
                : 'border border-border bg-surface text-ink-secondary hover:text-ink'
            )}
          >
            {tab === 'ALL' ? 'All' : formatBookingStatus(tab)} ({tabCounts[tab] || 0})
          </button>
        ))}
      </div>

      {filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No bookings in this status"
          description="Accepted and confirmed jobs will appear here as you manage customer appointments."
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <WorkerBookingCard
              key={booking._id}
              booking={booking}
              busy={busyId === booking._id}
              onViewDetails={(b) => setDetailBooking(b)}
              onMarkInProgress={handleStart}
              onMarkCompleted={openCompletePrompt}
              onMarkCashCollected={handleMarkCashCollected}
              onCancel={(b) => setCancelTarget(b)}
            />
          ))}
        </div>
      )}

      <BookingDetailModal
        item={detailBooking}
        isOpen={Boolean(detailBooking)}
        onClose={() => setDetailBooking(null)}
        onMarkInProgress={handleStart}
        onMarkCompleted={openCompletePrompt}
        onMarkCashCollected={handleMarkCashCollected}
        onCancelBooking={(b) => setCancelTarget(b)}
      />

      <RejectionModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        target={cancelTarget}
        mode="cancel"
        onConfirm={(id, reason) =>
          transitionBookingStatus(id, 'CANCELLED', reason)
        }
      />

      {completeTarget && (
        <Modal
          isOpen={Boolean(completeTarget)}
          onClose={() => setCompleteTarget(null)}
          title={`Complete ${completeTarget.bookingCode}`}
          description={completeTarget.serviceTitle}
          size="sm"
        >
          <form onSubmit={handleConfirmComplete} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Final Price (Rs.)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={finalPriceInput}
                onChange={(e) => setFinalPriceInput(e.target.value)}
                className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
              <p className="mt-1 text-xs text-ink-secondary">
                Estimated quote was Rs. {Number(completeTarget.estimatedPrice ?? 0).toLocaleString()}.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompleteTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busyId === completeTarget._id}>
                {busyId === completeTarget._id ? 'Completing...' : 'Confirm Completion'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
