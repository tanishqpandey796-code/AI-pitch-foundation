import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useCustomer } from '../../context/CustomerContext';
import { Badge, Button, Card, EmptyState, LoadingSpinner } from '../../components/common';
import ServiceCategoryCard from '../../components/customer/ServiceCategoryCard';
import WorkerCard from '../../components/customer/WorkerCard';
import WorkerDetailModal from '../../components/customer/WorkerDetailModal';
import { BOOKING_STATUS_BADGE_VARIANT, formatBookingStatus } from '../../utils/statusFormat';
import { getApiErrorMessage } from '../../services/api';

const ACTIVE_STATUSES = ['PENDING', 'ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'];

export default function CustomerDashboardPage() {
  const {
    profile,
    categories,
    workers,
    bookings,
    selectedLocation,
    loading,
    error,
    reloadCustomerData,
    openBookingModal,
    confirmBooking,
  } = useCustomer();

  const [selectedWorker, setSelectedWorker] = useState(null);
  const [confirmingId, setConfirmingId] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive !== false).slice(0, 6),
    [categories],
  );

  const areaWorkers = useMemo(() => {
    const filtered =
      !selectedLocation || selectedLocation === 'All Areas'
        ? workers
        : workers.filter((w) => {
            const areas = Array.isArray(w.serviceAreas) ? w.serviceAreas : [];
            return (
              areas.includes(selectedLocation) ||
              (w.locationLabel &&
                w.locationLabel.toLowerCase().includes(selectedLocation.toLowerCase()))
            );
          });
    return (filtered.length > 0 ? filtered : workers).slice(0, 4);
  }, [workers, selectedLocation]);

  const upcomingBookings = useMemo(
    () => bookings.filter((b) => ACTIVE_STATUSES.includes(b.status)).slice(0, 4),
    [bookings],
  );

  const completedCount = useMemo(
    () => bookings.filter((b) => b.status === 'COMPLETED').length,
    [bookings],
  );

  const awaitingConfirmationCount = useMemo(
    () => bookings.filter((b) => b.status === 'ACCEPTED').length,
    [bookings],
  );

  const handleQuickConfirm = async (bookingId) => {
    setActionError('');
    setActionMessage('');
    setConfirmingId(bookingId);
    try {
      await confirmBooking(bookingId);
      setActionMessage('Booking confirmed successfully.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to confirm booking.'));
    } finally {
      setConfirmingId('');
    }
  };

  if (loading && categories.length === 0 && workers.length === 0 && bookings.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading your customer dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {(error || actionError) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError || error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={reloadCustomerData}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      {actionMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#173B68] via-[#1E4B85] to-[#0F766E] p-6 sm:p-8 text-white shadow-sm">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#5EEAD4]" />
              <span>Welcome back{profile?.name ? `, ${profile.name}` : ''}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Trusted Local Professionals, Ready When You Need Them
            </h1>
            <p className="text-sm sm:text-base text-slate-100/90">
              Book verified plumbers, electricians, AC technicians, and home specialists in{' '}
              <span className="font-semibold text-white">{selectedLocation || 'All Areas'}</span>{' '}
              with transparent upfront pricing.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                variant="secondary"
                className="bg-[#14B8A6] text-white hover:bg-[#0D9488] border-0"
                onClick={() => openBookingModal()}
              >
                <Plus className="mr-1.5 h-4 w-4" />
                Book a Service
              </Button>
              <Link to="/customer/workers">
                <Button
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  Browse Workers
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[280px]">
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-slate-200">Active Bookings</p>
              <p className="mt-1 text-2xl font-bold">{upcomingBookings.length}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-slate-200">Completed Jobs</p>
              <p className="mt-1 text-2xl font-bold">{completedCount}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-slate-200">Verified Pros</p>
              <p className="mt-1 text-2xl font-bold">{workers.length}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-slate-200">Needs Confirm</p>
              <p className="mt-1 text-2xl font-bold">{awaitingConfirmationCount}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Awaiting Customer Confirmation Callout */}
      {awaitingConfirmationCount > 0 && (
        <Card className="border-[#14B8A6]/40 bg-teal-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14B8A6]/15 text-[#0F766E]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#172033]">
                  {awaitingConfirmationCount}{' '}
                  {awaitingConfirmationCount === 1 ? 'booking has' : 'bookings have'} been accepted
                  by the worker
                </p>
                <p className="text-xs text-[#64748B]">
                  Confirm accepted bookings so your technician can lock the slot and start the job.
                </p>
              </div>
            </div>
            <Link to="/customer/bookings">
              <Button size="sm">Review & Confirm</Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Service Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#172033]">Service Categories</h2>
            <p className="text-sm text-[#64748B]">Select a service category to book or explore</p>
          </div>
          <Link
            to="/customer/services"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#173B68] hover:text-[#14B8A6]"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {activeCategories.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title="No service categories available"
            description="Categories will appear here once active services are published by the platform."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeCategories.map((category) => (
              <ServiceCategoryCard
                key={category._id}
                category={category}
                onQuickBook={(categoryId) => openBookingModal({ categoryId })}
                onTagClick={(categoryId, tag) =>
                  openBookingModal({ categoryId, serviceTitle: tag })
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Top Workers in Area */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#172033]">
              Verified Professionals{' '}
              {selectedLocation && selectedLocation !== 'All Areas' ? `in ${selectedLocation}` : ''}
            </h2>
            <p className="text-sm text-[#64748B]">
              Top-rated specialists ready for direct booking
            </p>
          </div>
          <Link
            to="/customer/workers"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#173B68] hover:text-[#14B8A6]"
          >
            Find More Workers
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {areaWorkers.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No verified professionals found"
            description="Try switching your service area or check back soon for newly verified workers."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {areaWorkers.map((worker) => (
              <WorkerCard
                key={worker._id}
                worker={worker}
                onViewDetails={(w) => setSelectedWorker(w)}
                onBookNow={(w) =>
                  openBookingModal({
                    workerId: w._id,
                    categoryId: w.categories?.[0]?._id || w.categories?.[0] || '',
                  })
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Bookings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#172033]">Upcoming & Active Bookings</h2>
            <p className="text-sm text-[#64748B]">Track your scheduled appointments in real time</p>
          </div>
          <Link
            to="/customer/bookings"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#173B68] hover:text-[#14B8A6]"
          >
            All Bookings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {upcomingBookings.length === 0 ? (
          <Card className="p-8 text-center">
            <Calendar className="mx-auto h-10 w-10 text-[#64748B]/60" />
            <h3 className="mt-3 text-base font-semibold text-[#172033]">No active bookings yet</h3>
            <p className="mt-1 text-sm text-[#64748B]">
              Need a hand with repairs or maintenance? Schedule a verified pro in seconds.
            </p>
            <Button className="mt-4" onClick={() => openBookingModal()}>
              Book Your First Service
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {upcomingBookings.map((booking) => (
              <Card key={booking._id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-[#64748B]">
                        {booking.bookingCode}
                      </span>
                      <h3 className="text-base font-semibold text-[#172033]">
                        {booking.serviceTitle}
                      </h3>
                    </div>
                    <Badge variant={BOOKING_STATUS_BADGE_VARIANT[booking.status] || 'neutral'}>
                      {formatBookingStatus(booking.status)}
                    </Badge>
                  </div>

                  <p className="text-sm text-[#64748B]">
                    Worker:{' '}
                    <span className="font-medium text-[#172033]">
                      {booking.worker?.name || 'Assigned Professional'}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {booking.scheduledDate
                        ? new Date(booking.scheduledDate).toLocaleDateString()
                        : 'TBD'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {booking.timeSlot}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#E5EAF1] pt-3">
                  <span className="text-sm font-semibold text-[#173B68]">
                    Rs. {Number(booking.finalPrice ?? booking.estimatedPrice ?? 0).toLocaleString()}
                  </span>
                  <div className="flex items-center gap-2">
                    {booking.status === 'ACCEPTED' && (
                      <Button
                        size="sm"
                        disabled={confirmingId === booking._id}
                        onClick={() => handleQuickConfirm(booking._id)}
                      >
                        {confirmingId === booking._id ? 'Confirming...' : 'Confirm'}
                      </Button>
                    )}
                    <Link to="/customer/bookings">
                      <Button size="sm" variant="outline">
                        Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {selectedWorker && (
        <WorkerDetailModal
          worker={selectedWorker}
          isOpen={Boolean(selectedWorker)}
          onClose={() => setSelectedWorker(null)}
          onBook={(w) => {
            setSelectedWorker(null);
            openBookingModal({
              workerId: w._id,
              categoryId: w.categories?.[0]?._id || w.categories?.[0] || '',
            });
          }}
        />
      )}
    </div>
  );
}
