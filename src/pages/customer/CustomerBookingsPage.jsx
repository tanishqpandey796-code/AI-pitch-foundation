import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  MessageSquare,
  RefreshCw,
  Search,
  Star,
  XCircle,
} from 'lucide-react';
import { useCustomer } from '../../context/CustomerContext';
import { getApiErrorMessage } from '../../services/api';
import { Badge, Button, Card, EmptyState, LoadingSpinner, Modal } from '../../components/common';
import {
  BOOKING_STATUS_BADGE_VARIANT,
  formatBookingStatus,
  formatPaymentMethod,
  formatPaymentStatus,
  PAYMENT_STATUS_BADGE_VARIANT,
} from '../../utils/statusFormat';
import CustomerPaymentModal from '../../components/customer/CustomerPaymentModal';

const STATUS_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
  { key: 'REJECTED', label: 'Rejected' },
];

export default function CustomerBookingsPage() {
  const {
    bookings,
    loading,
    error,
    reloadCustomerData,
    confirmBooking,
    cancelBooking,
    submitReview,
    openBookingModal,
  } = useCustomer();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailBooking, setDetailBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [submittingId, setSubmittingId] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (statusFilter !== 'ALL' && booking.status !== statusFilter) return false;
      if (!q) return true;
      return (
        booking.bookingCode?.toLowerCase().includes(q) ||
        booking.serviceTitle?.toLowerCase().includes(q) ||
        booking.worker?.name?.toLowerCase().includes(q) ||
        booking.category?.name?.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, searchQuery]);

  const handleConfirm = async (bookingId) => {
    setActionError('');
    setFeedbackMessage('');
    setSubmittingId(bookingId);
    try {
      await confirmBooking(bookingId);
      setFeedbackMessage('Booking confirmed. Your worker has been notified.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to confirm booking.'));
    } finally {
      setSubmittingId('');
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    const trimmed = cancelReason.trim();
    if (trimmed.length < 3) {
      setActionError('Please enter a cancellation reason (at least 3 characters).');
      return;
    }

    setActionError('');
    setFeedbackMessage('');
    setSubmittingId(cancelTarget._id);
    try {
      await cancelBooking(cancelTarget._id, trimmed);
      setCancelTarget(null);
      setCancelReason('');
      setFeedbackMessage('Booking cancelled successfully.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to cancel booking.'));
    } finally {
      setSubmittingId('');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;

    setActionError('');
    setFeedbackMessage('');
    setSubmittingId(reviewTarget._id);
    try {
      await submitReview(reviewTarget._id, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewTarget(null);
      setReviewRating(5);
      setReviewComment('');
      setFeedbackMessage('Thank you! Your review has been published.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to submit review.'));
    } finally {
      setSubmittingId('');
    }
  };

  if (loading && bookings.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading your bookings..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">My Bookings</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Track booking lifecycle from pending request to worker acceptance, confirmation, and completion.
          </p>
        </div>
        <Button onClick={() => openBookingModal()}>New Booking</Button>
      </div>

      {(error || actionError) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError || error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={reloadCustomerData}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      )}

      {feedbackMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Search + Status Tabs */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by booking code, service, or worker name..."
            className="w-full rounded-xl border border-[#E5EAF1] bg-white py-2.5 pl-9 pr-4 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.key === 'ALL'
                ? bookings.length
                : bookings.filter((b) => b.status === tab.key).length;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  statusFilter === tab.key
                    ? 'bg-[#173B68] text-white'
                    : 'border border-[#E5EAF1] bg-white text-[#64748B] hover:text-[#172033]'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No bookings found"
          description={
            statusFilter === 'ALL' && !searchQuery
              ? 'You have not placed any service bookings yet.'
              : 'No bookings match the selected status or search filter.'
          }
          action={
            <Button onClick={() => openBookingModal()}>Book a Service</Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const canConfirm = booking.status === 'ACCEPTED';
            const canCancel = ['PENDING', 'ACCEPTED', 'CONFIRMED'].includes(booking.status);
            const canReview = booking.status === 'COMPLETED';
            const paymentInfo = booking.payment || null;
            const paymentStatus = paymentInfo?.status || 'PENDING';
            const isPaid = ['CAPTURED', 'RECORDED'].includes(paymentStatus);
            const canPay =
              booking.status === 'COMPLETED' &&
              Number(booking.finalPrice ?? 0) > 0 &&
              !isPaid;
            const isBusy = submittingId === booking._id;

            return (
              <Card key={booking._id} className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-md bg-[#F7F9FC] px-2 py-0.5 text-xs font-semibold text-[#173B68]">
                        {booking.bookingCode}
                      </span>
                      <Badge variant={BOOKING_STATUS_BADGE_VARIANT[booking.status] || 'neutral'}>
                        {formatBookingStatus(booking.status)}
                      </Badge>
                      {booking.category?.name && (
                        <span className="text-xs font-medium text-[#64748B]">
                          {booking.category.name}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-semibold text-[#172033]">{booking.serviceTitle}</h3>

                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[#64748B]">
                      <span>
                        Worker:{' '}
                        <strong className="font-medium text-[#172033]">
                          {booking.worker?.name || 'Professional'}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-[#14B8A6]" />
                        {booking.scheduledDate
                          ? new Date(booking.scheduledDate).toLocaleDateString()
                          : 'TBD'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-[#14B8A6]" />
                        {booking.timeSlot}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="h-4 w-4 text-[#14B8A6]" />
                        {formatPaymentMethod(paymentInfo?.method || booking.paymentMethod)}
                      </span>
                      {booking.status === 'COMPLETED' && (
                        <Badge
                          variant={
                            PAYMENT_STATUS_BADGE_VARIANT[paymentStatus] ||
                            'neutral'
                          }
                        >
                          {formatPaymentStatus(paymentStatus)}
                        </Badge>
                      )}
                    </div>

                    <p className="inline-flex items-start gap-1.5 text-xs text-[#64748B]">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{booking.serviceAddress}</span>
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-3 border-t border-[#E5EAF1] pt-3 lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="text-left lg:text-right">
                      <p className="text-xs text-[#64748B]">
                        {booking.finalPrice != null ? 'Final Price' : 'Estimated Price'}
                      </p>
                      <p className="text-xl font-bold text-[#173B68]">
                        Rs. {Number(booking.finalPrice ?? booking.estimatedPrice ?? 0).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {canConfirm && (
                        <Button
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleConfirm(booking._id)}
                        >
                          {isBusy ? 'Confirming...' : 'Confirm Booking'}
                        </Button>
                      )}
                      {canPay && (
                        <Button
                          size="sm"
                          disabled={isBusy}
                          onClick={() => {
                            setActionError('');
                            setPaymentTarget(booking);
                          }}
                        >
                          <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                          Pay Now
                        </Button>
                      )}
                      {isPaid && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPaymentTarget(booking)}
                        >
                          Receipt
                        </Button>
                      )}
                      {canReview && (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() => {
                            setActionError('');
                            setReviewTarget(booking);
                            setReviewRating(5);
                            setReviewComment('');
                          }}
                        >
                          <Star className="mr-1.5 h-3.5 w-3.5" />
                          Leave Review
                        </Button>
                      )}
                      {canCancel && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          className="border-red-200 text-red-600 hover:bg-red-50"
                          onClick={() => {
                            setActionError('');
                            setCancelTarget(booking);
                            setCancelReason('');
                          }}
                        >
                          <XCircle className="mr-1.5 h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDetailBooking(booking)}
                      >
                        Details
                      </Button>
                      {['ACCEPTED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(
                        booking.status
                      ) && (
                        <Button
                          as={Link}
                          to={`/customer/messages?bookingId=${booking._id}`}
                          size="sm"
                          variant="outline"
                          leftIcon={MessageSquare}
                        >
                          Chat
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

      {/* Detail Modal */}
      {detailBooking && (
        <Modal
          isOpen={Boolean(detailBooking)}
          onClose={() => setDetailBooking(null)}
          title={`Booking ${detailBooking.bookingCode}`}
          size="lg"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5EAF1] pb-3">
              <div>
                <h3 className="text-lg font-semibold text-[#172033]">
                  {detailBooking.serviceTitle}
                </h3>
                <p className="text-sm text-[#64748B]">
                  {detailBooking.category?.name || 'Service Request'}
                </p>
              </div>
              <Badge variant={BOOKING_STATUS_BADGE_VARIANT[detailBooking.status] || 'neutral'}>
                {formatBookingStatus(detailBooking.status)}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
              <div className="rounded-xl bg-[#F7F9FC] p-3">
                <p className="text-xs text-[#64748B]">Assigned Worker</p>
                <p className="mt-1 font-medium text-[#172033]">
                  {detailBooking.worker?.name || 'Professional'}
                </p>
                {detailBooking.worker?.phone && (
                  <p className="text-xs text-[#64748B]">{detailBooking.worker.phone}</p>
                )}
              </div>
              <div className="rounded-xl bg-[#F7F9FC] p-3">
                <p className="text-xs text-[#64748B]">Schedule & Payment</p>
                <p className="mt-1 font-medium text-[#172033]">
                  {detailBooking.scheduledDate
                    ? new Date(detailBooking.scheduledDate).toLocaleDateString()
                    : 'TBD'}{' '}
                  • {detailBooking.timeSlot}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                  <span>
                    {formatPaymentMethod(
                      detailBooking.payment?.method || detailBooking.paymentMethod || 'CASH'
                    )}{' '}
                    • Rs.{' '}
                    {Number(
                      detailBooking.finalPrice ?? detailBooking.estimatedPrice ?? 0
                    ).toLocaleString()}
                  </span>
                  <Badge
                    variant={
                      PAYMENT_STATUS_BADGE_VARIANT[
                        detailBooking.payment?.status || 'PENDING'
                      ] || 'neutral'
                    }
                  >
                    {formatPaymentStatus(detailBooking.payment?.status || 'PENDING')}
                  </Badge>
                </div>
                {(detailBooking.payment?.razorpayPaymentId ||
                  detailBooking.payment?.transactionRef) && (
                  <p className="mt-1 text-[11px] font-mono text-[#64748B]">
                    Ref:{' '}
                    {detailBooking.payment?.razorpayPaymentId ||
                      detailBooking.payment?.transactionRef}
                  </p>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#64748B]">Service Address</p>
              <p className="mt-1 text-sm text-[#172033]">{detailBooking.serviceAddress}</p>
            </div>

            {detailBooking.description && (
              <div>
                <p className="text-xs font-medium text-[#64748B]">Job Description</p>
                <p className="mt-1 text-sm text-[#172033] whitespace-pre-line">
                  {detailBooking.description}
                </p>
              </div>
            )}

            {(detailBooking.cancellationReason || detailBooking.rejectionReason) && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <p className="font-medium">
                  {detailBooking.rejectionReason ? 'Rejection Reason' : 'Cancellation Reason'}
                </p>
                <p className="mt-1">
                  {detailBooking.rejectionReason || detailBooking.cancellationReason}
                </p>
              </div>
            )}

            {Array.isArray(detailBooking.statusHistory) &&
              detailBooking.statusHistory.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#64748B]">
                    Status Timeline
                  </p>
                  <div className="space-y-2">
                    {detailBooking.statusHistory.map((item, idx) => (
                      <div
                        key={`${item.status}-${idx}`}
                        className="flex items-center justify-between rounded-lg border border-[#E5EAF1] px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[#172033]">
                          {formatBookingStatus(item.status)}
                          {item.reason ? ` — ${item.reason}` : ''}
                        </span>
                        <span className="text-[#64748B]">
                          {item.changedAt ? new Date(item.changedAt).toLocaleString() : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {['ACCEPTED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(
              detailBooking.status
            ) && (
              <div className="flex justify-end border-t border-[#E5EAF1] pt-3">
                <Button
                  as={Link}
                  to={`/customer/messages?bookingId=${detailBooking._id}`}
                  leftIcon={MessageSquare}
                  onClick={() => setDetailBooking(null)}
                >
                  Open Booking Chat
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Cancel Modal */}
      {cancelTarget && (
        <Modal
          isOpen={Boolean(cancelTarget)}
          onClose={() => setCancelTarget(null)}
          title={`Cancel Booking ${cancelTarget.bookingCode}`}
          size="md"
        >
          <form onSubmit={handleCancelSubmit} className="space-y-4">
            <p className="text-sm text-[#64748B]">
              Please provide a short reason for cancelling{' '}
              <strong className="text-[#172033]">{cancelTarget.serviceTitle}</strong>.
            </p>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#172033]">
                Cancellation Reason
              </label>
              <textarea
                rows={3}
                required
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Need to reschedule to another date"
                className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setCancelTarget(null)}>
                Keep Booking
              </Button>
              <Button
                type="submit"
                disabled={submittingId === cancelTarget._id}
                className="bg-[#DC2626] hover:bg-red-700"
              >
                {submittingId === cancelTarget._id ? 'Cancelling...' : 'Confirm Cancellation'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {reviewTarget && (
        <Modal
          isOpen={Boolean(reviewTarget)}
          onClose={() => setReviewTarget(null)}
          title={`Rate ${reviewTarget.worker?.name || 'Professional'}`}
          size="md"
        >
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#172033]">Your Rating</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="rounded-lg p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-7 w-7 ${
                        star <= reviewRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-medium text-[#64748B]">
                  {reviewRating} / 5
                </span>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#172033]">
                Review Comment
              </label>
              <textarea
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share punctuality, workmanship, and pricing feedback..."
                className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setReviewTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submittingId === reviewTarget._id}>
                {submittingId === reviewTarget._id ? 'Submitting...' : 'Submit Review'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <CustomerPaymentModal
        booking={paymentTarget}
        isOpen={Boolean(paymentTarget)}
        onClose={() => setPaymentTarget(null)}
        onPaymentUpdated={reloadCustomerData}
      />
    </div>
  );
}
