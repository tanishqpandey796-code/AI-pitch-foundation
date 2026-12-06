import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  INITIAL_WORKER_BOOKINGS,
  INITIAL_WORKER_REQUESTS,
} from '@/data/workerBookings';
import { INITIAL_WORKER_SERVICES } from '@/data/workerServices';
import { INITIAL_WORKER_PROFILE } from '@/data/workerProfile';
import {
  INITIAL_WORKER_EARNINGS,
  INITIAL_WORKER_NOTIFICATIONS,
} from '@/data/workerStats';

const WorkerContext = createContext(null);

export const VALID_BOOKING_TRANSITIONS = {
  Confirmed: ['In Progress', 'Cancelled'],
  Upcoming: ['In Progress', 'Cancelled'],
  'In Progress': ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
};

/**
 * Shared local mock state for the Worker Portal across layout and all 5 pages.
 * Keeps dashboard statistics, pending requests, bookings, services, availability,
 * and profile changes synchronized without backend APIs.
 */
export function WorkerProvider({ children }) {
  const [requests, setRequests] = useState(INITIAL_WORKER_REQUESTS);
  const [bookings, setBookings] = useState(INITIAL_WORKER_BOOKINGS);
  const [services, setServices] = useState(INITIAL_WORKER_SERVICES);
  const [profile, setProfile] = useState(INITIAL_WORKER_PROFILE);
  const [notifications, setNotifications] = useState(
    INITIAL_WORKER_NOTIFICATIONS
  );
  const [earnings, setEarnings] = useState(INITIAL_WORKER_EARNINGS);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = useCallback((type, message) => {
    setFeedback({ id: Date.now(), type, message });
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const isAvailable = profile.availability.isAvailable;

  const toggleAvailability = useCallback(() => {
    setProfile((prev) => {
      const nextAvailable = !prev.availability.isAvailable;
      showFeedback(
        nextAvailable ? 'success' : 'neutral',
        nextAvailable
          ? 'Status updated to Available (Online). You can receive new direct booking requests (demo).'
          : 'Status updated to Unavailable (Offline). Unavailable workers will not receive new booking requests (demo).'
      );
      return {
        ...prev,
        availability: {
          ...prev.availability,
          isAvailable: nextAvailable,
        },
      };
    });
  }, [showFeedback]);

  const setAvailabilityStatus = useCallback(
    (nextAvailable) => {
      setProfile((prev) => {
        if (prev.availability.isAvailable === nextAvailable) return prev;
        showFeedback(
          nextAvailable ? 'success' : 'neutral',
          nextAvailable
            ? 'Status updated to Available (Online). You can receive new direct booking requests (demo).'
            : 'Status updated to Unavailable (Offline). Unavailable workers will not receive new booking requests (demo).'
        );
        return {
          ...prev,
          availability: {
            ...prev.availability,
            isAvailable: nextAvailable,
          },
        };
      });
    },
    [showFeedback]
  );

  /**
   * Pending -> Accepted -> Confirmed
   */
  const acceptRequest = useCallback(
    (requestId) => {
      const target = requests.find((r) => r.id === requestId);
      if (!target || target.status !== 'Pending') return;

      const confirmedId = target.id.replace('REQ-', 'WB-');
      const nowLabel = 'Just now';

      const confirmedBooking = {
        id: confirmedId,
        customerName: target.customerName,
        customerPhoto: target.customerPhoto,
        customerLocation: target.customerLocation,
        address: target.address,
        customerPhoneMask: target.customerPhoneMask,
        serviceCategory: target.serviceCategory,
        serviceTitle: target.serviceTitle,
        date: target.requestedDate,
        timeSlot: target.requestedTime,
        description: target.description,
        attachmentPreview: target.attachmentPreview,
        estimatedPrice: target.estimatedPrice,
        finalPrice: null,
        paymentMethod: target.paymentMethod,
        status: 'Confirmed',
        cancellationReason: '',
        timeline: [
          ...(target.timeline || []),
          {
            step: 'Accepted',
            timestamp: nowLabel,
            note: 'Worker accepted the booking request.',
          },
          {
            step: 'Confirmed',
            timestamp: nowLabel,
            note: 'Booking moved to Confirmed schedule.',
          },
        ],
      };

      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      setBookings((prev) => [confirmedBooking, ...prev]);
      setNotifications((prev) => [
        {
          id: `wn-${Date.now()}`,
          title: `Request ${target.id} Accepted`,
          message: `${target.serviceTitle} with ${target.customerName} is now Confirmed (${confirmedId}).`,
          time: 'Just now',
          unread: true,
        },
        ...prev,
      ]);
      showFeedback(
        'success',
        `Accepted ${target.id}. Moved to Confirmed Bookings as ${confirmedId}.`
      );
    },
    [requests, showFeedback]
  );

  /**
   * Pending -> Rejected (requires reason)
   */
  const rejectRequest = useCallback(
    (requestId, reason) => {
      const target = requests.find((r) => r.id === requestId);
      const trimmedReason = (reason || '').trim();
      if (!target || target.status !== 'Pending' || !trimmedReason) return false;

      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      setNotifications((prev) => [
        {
          id: `wn-${Date.now()}`,
          title: `Request ${target.id} Rejected`,
          message: `Declined "${target.serviceTitle}" — Reason: ${trimmedReason}`,
          time: 'Just now',
          unread: false,
        },
        ...prev,
      ]);
      showFeedback(
        'neutral',
        `Request ${target.id} rejected locally (Reason recorded).`
      );
      return true;
    },
    [requests, showFeedback]
  );

  /**
   * Enforces valid status transitions on active bookings:
   * Confirmed / Upcoming -> In Progress -> Completed
   * Confirmed / Upcoming / In Progress -> Cancelled (with reason)
   */
  const transitionBookingStatus = useCallback(
    (bookingId, nextStatus, reason = '') => {
      const target = bookings.find((b) => b.id === bookingId);
      if (!target) return false;

      const allowed = VALID_BOOKING_TRANSITIONS[target.status] || [];
      if (!allowed.includes(nextStatus)) {
        showFeedback(
          'error',
          `Invalid transition: cannot change ${target.status} to ${nextStatus}.`
        );
        return false;
      }

      if (nextStatus === 'Cancelled' && !reason.trim()) {
        return false;
      }

      const nowLabel = 'Just now';
      const stepNote =
        nextStatus === 'In Progress'
          ? 'Worker marked job as In Progress.'
          : nextStatus === 'Completed'
            ? 'Job completed and recorded in demo stats.'
            : `Cancelled: ${reason.trim()}`;

      setBookings((prev) =>
        prev.map((item) => {
          if (item.id !== bookingId) return item;
          return {
            ...item,
            status: nextStatus,
            finalPrice:
              nextStatus === 'Completed'
                ? item.finalPrice ?? item.estimatedPrice
                : item.finalPrice,
            cancellationReason:
              nextStatus === 'Cancelled'
                ? reason.trim()
                : item.cancellationReason,
            timeline: [
              ...(item.timeline || []),
              { step: nextStatus, timestamp: nowLabel, note: stepNote },
            ],
          };
        })
      );

      if (nextStatus === 'Completed') {
        const earned = target.finalPrice ?? target.estimatedPrice ?? 0;
        setEarnings((prev) => ({
          ...prev,
          thisWeek: prev.thisWeek + earned,
          thisMonth: prev.thisMonth + earned,
          totalCompletedDemo: prev.totalCompletedDemo + earned,
        }));
      }

      showFeedback(
        nextStatus === 'Cancelled' ? 'neutral' : 'success',
        `Booking ${bookingId} updated to ${nextStatus}.`
      );
      return true;
    },
    [bookings, showFeedback]
  );

  const addService = useCallback(
    (serviceData) => {
      const created = {
        ...serviceData,
        id: `ws-${Date.now()}`,
        price: Number(serviceData.price),
      };
      setServices((prev) => [created, ...prev]);
      showFeedback('success', `Service "${created.title}" added locally.`);
    },
    [showFeedback]
  );

  const updateService = useCallback(
    (serviceId, serviceData) => {
      setServices((prev) =>
        prev.map((item) =>
          item.id === serviceId
            ? { ...item, ...serviceData, price: Number(serviceData.price) }
            : item
        )
      );
      showFeedback('success', `Service "${serviceData.title}" updated.`);
    },
    [showFeedback]
  );

  const removeService = useCallback(
    (serviceId) => {
      const target = services.find((s) => s.id === serviceId);
      setServices((prev) => prev.filter((item) => item.id !== serviceId));
      if (target) {
        showFeedback('neutral', `Removed service "${target.title}".`);
      }
    },
    [services, showFeedback]
  );

  const toggleServiceAvailability = useCallback((serviceId) => {
    setServices((prev) =>
      prev.map((item) =>
        item.id === serviceId ? { ...item, available: !item.available } : item
      )
    );
  }, []);

  const updateProfile = useCallback(
    (updates) => {
      setProfile((prev) => ({ ...prev, ...updates }));
      showFeedback('success', 'Worker profile changes saved locally.');
    },
    [showFeedback]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  }, []);

  const stats = useMemo(() => {
    const confirmedCount = bookings.filter((b) => b.status === 'Confirmed').length;
    const upcomingCount = bookings.filter((b) =>
      ['Confirmed', 'Upcoming'].includes(b.status)
    ).length;
    const inProgressCount = bookings.filter(
      (b) => b.status === 'In Progress'
    ).length;
    const completedCount = bookings.filter(
      (b) => b.status === 'Completed'
    ).length;

    return {
      totalBookings: bookings.length,
      pendingRequests: requests.length,
      upcomingJobs: upcomingCount,
      confirmedJobs: confirmedCount,
      inProgressJobs: inProgressCount,
      completedJobs: completedCount,
    };
  }, [bookings, requests]);

  const value = useMemo(
    () => ({
      requests,
      bookings,
      services,
      profile,
      notifications,
      earnings,
      stats,
      isAvailable,
      feedback,
      dismissFeedback,
      toggleAvailability,
      setAvailabilityStatus,
      acceptRequest,
      rejectRequest,
      transitionBookingStatus,
      addService,
      updateService,
      removeService,
      toggleServiceAvailability,
      updateProfile,
      markAllNotificationsRead,
      markNotificationRead,
    }),
    [
      requests,
      bookings,
      services,
      profile,
      notifications,
      earnings,
      stats,
      isAvailable,
      feedback,
      dismissFeedback,
      toggleAvailability,
      setAvailabilityStatus,
      acceptRequest,
      rejectRequest,
      transitionBookingStatus,
      addService,
      updateService,
      removeService,
      toggleServiceAvailability,
      updateProfile,
      markAllNotificationsRead,
      markNotificationRead,
    ]
  );

  return (
    <WorkerContext.Provider value={value}>{children}</WorkerContext.Provider>
  );
}

export function useWorker() {
  const context = useContext(WorkerContext);
  if (!context) {
    throw new Error('useWorker must be used within a WorkerProvider');
  }
  return context;
}
