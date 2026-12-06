import { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  CalendarPlus,
  RotateCcw,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  PageHeader,
  Select,
} from '@/components/common';
import { useCustomer } from '@/context/CustomerContext';
import { cn } from '@/utils/cn';

const STATUS_BADGE = {
  Confirmed: 'success',
  'In Progress': 'secondary',
  Pending: 'primary',
  Completed: 'neutral',
  Cancelled: 'error',
};

const FILTER_TABS = [
  { key: 'all', label: 'All Bookings' },
  { key: 'upcoming', label: 'Upcoming & Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const RESCHEDULE_SLOTS = [
  { value: '09:00 AM - 11:00 AM', label: '09:00 AM - 11:00 AM' },
  { value: '11:00 AM - 01:00 PM', label: '11:00 AM - 01:00 PM' },
  { value: '02:00 PM - 04:00 PM', label: '02:00 PM - 04:00 PM' },
  { value: '04:00 PM - 06:00 PM', label: '04:00 PM - 06:00 PM' },
];

/**
 * Customer Bookings page with status filtering, rescheduling, cancellation, and re-booking.
 */
export default function CustomerBookingsPage() {
  const {
    bookings,
    openBookingModal,
    cancelBooking,
    rescheduleBooking,
  } = useCustomer();

  const [activeTab, setActiveTab] = useState('all');
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState(RESCHEDULE_SLOTS[0].value);
  const [cancelTarget, setCancelTarget] = useState(null);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'upcoming') {
      return bookings.filter((b) =>
        ['Confirmed', 'Pending', 'In Progress'].includes(b.status)
      );
    }
    if (activeTab === 'completed') {
      return bookings.filter((b) => b.status === 'Completed');
    }
    if (activeTab === 'cancelled') {
      return bookings.filter((b) => b.status === 'Cancelled');
    }
    return bookings;
  }, [bookings, activeTab]);

  const openReschedule = (booking) => {
    setRescheduleTarget(booking);
    setRescheduleDate(booking.date);
    setRescheduleSlot(booking.timeSlot);
  };

  const handleConfirmReschedule = (event) => {
    event.preventDefault();
    if (!rescheduleTarget) return;
    rescheduleBooking(rescheduleTarget.id, rescheduleDate, rescheduleSlot);
    setRescheduleTarget(null);
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    cancelBooking(cancelTarget.id);
    setCancelTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        description="Manage upcoming visits, reschedule time windows, or re-book completed services."
        badge={<Badge variant="primary">{bookings.length} Total</Badge>}
        actions={
          <Button
            variant="primary"
            leftIcon={CalendarPlus}
            onClick={() => openBookingModal()}
          >
            New Booking
          </Button>
        }
      />

      {/* Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter bookings by status"
        className="flex flex-wrap gap-2"
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'min-h-[40px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
              activeTab === tab.key
                ? 'border-primary bg-primary text-white shadow-sm'
                : 'border-border bg-surface text-ink-secondary hover:bg-background hover:text-ink'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Booking Cards List */}
      {filteredBookings.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-base font-semibold text-ink">
            No bookings in this view
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Book a verified professional directly whenever you need home or
            local support.
          </p>
          <div className="mt-4 flex justify-center">
            <Button
              variant="primary"
              leftIcon={CalendarPlus}
              onClick={() => openBookingModal()}
            >
              Book a Service
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const isActionable = ['Confirmed', 'Pending'].includes(
              booking.status
            );
            return (
              <Card key={booking.id}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold tracking-wide text-primary">
                        {booking.id}
                      </span>
                      <Badge
                        variant={STATUS_BADGE[booking.status] || 'neutral'}
                        dot
                      >
                        {booking.status}
                      </Badge>
                      <Badge variant="neutral">{booking.category}</Badge>
                    </div>

                    <div>
                      <h2 className="text-base font-semibold text-ink">
                        {booking.serviceTitle}
                      </h2>
                      <p className="mt-0.5 text-sm text-ink-secondary">
                        Professional:{' '}
                        <strong className="font-medium text-ink">
                          {booking.workerName}
                        </strong>{' '}
                        ({booking.workerProfession})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        {booking.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                        {booking.timeSlot}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-ink-secondary" aria-hidden="true" />
                        {booking.address}
                      </span>
                    </div>

                    {booking.notes && (
                      <p className="rounded-lg bg-background px-3 py-2 text-xs text-ink-secondary">
                        Note: {booking.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-3 border-t border-border pt-4 lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="text-left lg:text-right">
                      <p className="text-[11px] uppercase tracking-wider text-ink-secondary">
                        Starting Estimate
                      </p>
                      <p className="text-lg font-bold text-ink">
                        ${booking.priceEstimate}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isActionable ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openReschedule(booking)}
                          >
                            Reschedule
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-error hover:bg-error-light hover:text-error"
                            onClick={() => setCancelTarget(booking)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={RotateCcw}
                          onClick={() =>
                            openBookingModal({
                              category: booking.category,
                              workerId: booking.workerId,
                              serviceTitle: booking.serviceTitle,
                            })
                          }
                        >
                          Book Again
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal */}
      <Modal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Booking"
        description={
          rescheduleTarget
            ? `Update date and arrival window for ${rescheduleTarget.id}`
            : ''
        }
        size="sm"
      >
        <form onSubmit={handleConfirmReschedule} className="space-y-4">
          <Input
            label="New Preferred Date"
            type="date"
            value={rescheduleDate}
            onChange={(event) => setRescheduleDate(event.target.value)}
            required
          />
          <Select
            label="New Arrival Window"
            options={RESCHEDULE_SLOTS}
            value={rescheduleSlot}
            onChange={(event) => setRescheduleSlot(event.target.value)}
            required
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => setRescheduleTarget(null)}
            >
              Keep Current
            </Button>
            <Button type="submit" variant="primary">
              Confirm New Slot
            </Button>
          </div>
        </form>
      </Modal>

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Booking"
        description={
          cancelTarget
            ? `Are you sure you want to cancel ${cancelTarget.id} (${cancelTarget.serviceTitle})?`
            : ''
        }
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>
              Keep Booking
            </Button>
            <Button variant="danger" onClick={handleConfirmCancel}>
              Confirm Cancel
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary">
          This updates the local mock booking status to{' '}
          <strong className="text-ink">Cancelled</strong>. You can re-book the
          same professional at any time.
        </p>
      </Modal>
    </div>
  );
}
