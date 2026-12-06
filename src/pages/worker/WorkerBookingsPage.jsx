import { useMemo, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { Badge, PageHeader } from '@/components/common';
import {
  BookingDetailModal,
  EmptyState,
  RejectionModal,
  WorkerBookingCard,
} from '@/components/worker';
import { DEMO_DATA_NOTICE } from '@/data/workerBookings';
import { useWorker } from '@/context/WorkerContext';
import { cn } from '@/utils/cn';

const BOOKING_TABS = [
  'All',
  'Confirmed',
  'Upcoming',
  'In Progress',
  'Completed',
  'Cancelled',
];

/**
 * Worker My Bookings page (/worker/bookings):
 * Filter across status tabs, inspect full booking details & status timeline,
 * and perform valid state transitions.
 */
export default function WorkerBookingsPage() {
  const { bookings, transitionBookingStatus } = useWorker();

  const [activeTab, setActiveTab] = useState('All');
  const [detailBooking, setDetailBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const tabCounts = useMemo(() => {
    const counts = { All: bookings.length };
    BOOKING_TABS.slice(1).forEach((tab) => {
      counts[tab] = bookings.filter((b) => b.status === tab).length;
    });
    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'All') return bookings;
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        description={DEMO_DATA_NOTICE}
        badge={<Badge variant="primary">{bookings.length} Total</Badge>}
      />

      {/* Status Filter Tabs */}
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
              'inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm',
              activeTab === tab
                ? 'border-primary bg-primary text-white shadow-sm'
                : 'border-border bg-surface text-ink-secondary hover:bg-background hover:text-ink'
            )}
          >
            <span>{tab}</span>
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[11px] font-semibold',
                activeTab === tab
                  ? 'bg-white/20 text-white'
                  : 'bg-background text-ink-secondary'
              )}
            >
              {tabCounts[tab] || 0}
            </span>
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title={`No ${activeTab === 'All' ? '' : activeTab.toLowerCase()} bookings`}
          description="Accepted booking requests and updated jobs appear in their matching status tabs."
          actionLabel={activeTab !== 'All' ? 'Show All Bookings' : undefined}
          onAction={activeTab !== 'All' ? () => setActiveTab('All') : undefined}
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <WorkerBookingCard
              key={booking.id}
              booking={booking}
              onViewDetails={setDetailBooking}
              onMarkInProgress={(id) =>
                transitionBookingStatus(id, 'In Progress')
              }
              onMarkCompleted={(id) => transitionBookingStatus(id, 'Completed')}
              onCancel={setCancelTarget}
            />
          ))}
        </div>
      )}

      <BookingDetailModal
        item={detailBooking}
        isOpen={Boolean(detailBooking)}
        onClose={() => setDetailBooking(null)}
        onMarkInProgress={(id) => transitionBookingStatus(id, 'In Progress')}
        onMarkCompleted={(id) => transitionBookingStatus(id, 'Completed')}
        onCancelBooking={setCancelTarget}
      />

      <RejectionModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        target={cancelTarget}
        mode="cancel"
        onConfirm={(id, reason) =>
          transitionBookingStatus(id, 'Cancelled', reason)
        }
      />
    </div>
  );
}
