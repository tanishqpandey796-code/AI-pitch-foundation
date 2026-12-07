import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import { getApiErrorMessage } from '../services/api';
import { listCategories } from '../services/categoryService';
import {
  getOwnWorkerProfile,
  updateOwnWorkerProfile,
  updateWorkerAvailability,
} from '../services/workerService';
import {
  acceptWorkerBooking,
  cancelBooking as cancelBookingApi,
  completeWorkerBooking,
  listBookings,
  listWorkerRequests,
  rejectWorkerBooking,
  startWorkerBooking,
} from '../services/bookingService';
import { confirmCashCollected } from '../services/paymentService';

const WorkerContext = createContext(null);

export const VALID_BOOKING_TRANSITIONS = {
  PENDING: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
  ACCEPTED: ['CANCELLED'],
  CONFIRMED: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
  REJECTED: [],
};

export function WorkerProvider({ children }) {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const showFeedback = useCallback((type, message) => {
    setFeedback({ id: Date.now(), type, message });
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const loadWorkerData = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError('');
    try {
      const [profileData, requestsData, bookingsResult, categoriesData] =
        await Promise.all([
          getOwnWorkerProfile(),
          listWorkerRequests(),
          listBookings({ limit: 50 }),
          listCategories({ includeInactive: true }),
        ]);

      setProfile(profileData || null);
      setRequests(Array.isArray(requestsData) ? requestsData : []);
      const allBookings = Array.isArray(bookingsResult?.items)
        ? bookingsResult.items
        : [];
      setBookings(allBookings.filter((b) => b.status !== 'PENDING'));
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load worker workspace.'));
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    loadWorkerData();
  }, [loadWorkerData]);

  const isAvailable = Boolean(profile?.isAvailable);

  const setAvailabilityStatus = useCallback(
    async (nextAvailable) => {
      try {
        const updated = await updateWorkerAvailability(Boolean(nextAvailable));
        setProfile((prev) =>
          prev ? { ...prev, isAvailable: updated.isAvailable } : updated
        );
        showFeedback(
          updated.isAvailable ? 'success' : 'neutral',
          updated.isAvailable
            ? 'Status updated to Available (Online). You can receive new direct booking requests.'
            : 'Status updated to Unavailable (Offline). New requests are paused while offline.'
        );
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to update availability.');
        showFeedback('error', message);
        throw err;
      }
    },
    [showFeedback]
  );

  const toggleAvailability = useCallback(() => {
    return setAvailabilityStatus(!isAvailable);
  }, [isAvailable, setAvailabilityStatus]);

  const acceptRequest = useCallback(
    async (requestId) => {
      try {
        const updated = await acceptWorkerBooking(requestId);
        await loadWorkerData();
        showFeedback(
          'success',
          `Accepted booking ${updated.bookingCode || ''}. Waiting for customer confirmation.`
        );
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to accept request.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadWorkerData, showFeedback]
  );

  const rejectRequest = useCallback(
    async (requestId, reason) => {
      try {
        const updated = await rejectWorkerBooking(requestId, reason);
        await loadWorkerData();
        showFeedback('neutral', `Rejected booking ${updated.bookingCode || ''}.`);
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to reject request.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadWorkerData, showFeedback]
  );

  const startBooking = useCallback(
    async (bookingId) => {
      try {
        const updated = await startWorkerBooking(bookingId);
        await loadWorkerData();
        showFeedback('success', `Marked ${updated.bookingCode || 'booking'} as In Progress.`);
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to start booking.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadWorkerData, showFeedback]
  );

  const completeBooking = useCallback(
    async (bookingId, finalPrice) => {
      try {
        const payload =
          finalPrice !== undefined && finalPrice !== null && finalPrice !== ''
            ? { finalPrice: Number(finalPrice) }
            : {};
        const updated = await completeWorkerBooking(bookingId, payload);
        await loadWorkerData();
        showFeedback('success', `Marked ${updated.bookingCode || 'booking'} as Completed.`);
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to complete booking.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadWorkerData, showFeedback]
  );

  const confirmCashCollection = useCallback(
    async (paymentId) => {
      try {
        const updated = await confirmCashCollected(paymentId);
        await loadWorkerData();
        showFeedback('success', 'Cash payment marked as collected.');
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to record cash collection.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadWorkerData, showFeedback]
  );

  const cancelBooking = useCallback(
    async (bookingId, reason) => {
      try {
        const updated = await cancelBookingApi(bookingId, reason);
        await loadWorkerData();
        showFeedback('neutral', `Cancelled booking ${updated.bookingCode || ''}.`);
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to cancel booking.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadWorkerData, showFeedback]
  );

  const transitionBookingStatus = useCallback(
    async (bookingId, nextStatus, extra) => {
      if (nextStatus === 'IN_PROGRESS') {
        return startBooking(bookingId);
      }
      if (nextStatus === 'COMPLETED') {
        return completeBooking(bookingId, extra);
      }
      if (nextStatus === 'CANCELLED') {
        return cancelBooking(bookingId, extra);
      }
      throw new Error(`Unsupported booking transition: ${nextStatus}`);
    },
    [startBooking, completeBooking, cancelBooking]
  );

  const updateProfile = useCallback(
    async (payload) => {
      try {
        const updated = await updateOwnWorkerProfile(payload);
        setProfile(updated);
        if (payload.name || payload.phone) {
          refreshUser().catch(() => {});
        }
        showFeedback('success', 'Worker profile updated successfully.');
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to update worker profile.');
        showFeedback('error', message);
        throw err;
      }
    },
    [refreshUser, showFeedback]
  );

  const stats = useMemo(() => {
    const activeCount = bookings.filter((b) =>
      ['ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status)
    ).length;
    const completedCount = bookings.filter((b) => b.status === 'COMPLETED').length;
    const confirmedCount = bookings.filter((b) => b.status === 'CONFIRMED').length;

    return {
      pendingRequests: requests.length,
      activeBookings: activeCount,
      confirmedBookings: confirmedCount,
      completedBookings: completedCount,
      totalCompletedJobs: profile?.completedJobs ?? completedCount,
      rating: Number(profile?.rating || 0),
      reviewsCount: Number(profile?.reviewsCount || 0),
    };
  }, [requests.length, bookings, profile?.completedJobs, profile?.rating, profile?.reviewsCount]);

  const earnings = useMemo(() => {
    const completed = bookings.filter((b) => b.status === 'COMPLETED');
    const totalEarned = completed.reduce(
      (sum, b) => sum + Number(b.finalPrice ?? b.estimatedPrice ?? 0),
      0
    );
    const pendingValue = bookings
      .filter((b) => ['ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status))
      .reduce((sum, b) => sum + Number(b.estimatedPrice ?? 0), 0);

    return {
      totalEarned,
      pendingValue,
      completedCount: completed.length,
      averageJobValue: completed.length > 0 ? Math.round(totalEarned / completed.length) : 0,
    };
  }, [bookings]);

  const value = useMemo(
    () => ({
      profile,
      categories,
      requests,
      bookings,
      stats,
      earnings,
      notifications: [],
      isAvailable,
      loading,
      error,
      feedback,
      reloadWorkerData: loadWorkerData,
      showFeedback,
      dismissFeedback,
      toggleAvailability,
      setAvailabilityStatus,
      acceptRequest,
      rejectRequest,
      startBooking,
      completeBooking,
      confirmCashCollection,
      cancelBooking,
      transitionBookingStatus,
      updateProfile,
    }),
    [
      profile,
      categories,
      requests,
      bookings,
      stats,
      earnings,
      isAvailable,
      loading,
      error,
      feedback,
      loadWorkerData,
      showFeedback,
      dismissFeedback,
      toggleAvailability,
      setAvailabilityStatus,
      acceptRequest,
      rejectRequest,
      startBooking,
      completeBooking,
      confirmCashCollection,
      cancelBooking,
      transitionBookingStatus,
      updateProfile,
    ]
  );

  return <WorkerContext.Provider value={value}>{children}</WorkerContext.Provider>;
}

export function useWorker() {
  const ctx = useContext(WorkerContext);
  if (!ctx) {
    throw new Error('useWorker must be used inside WorkerProvider');
  }
  return ctx;
}
