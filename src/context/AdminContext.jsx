import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { INITIAL_ADMIN_NOTIFICATIONS } from '@/data/admin/dashboardStats';
import { INITIAL_ADMIN_CUSTOMERS } from '@/data/admin/customers';
import { INITIAL_ADMIN_WORKERS } from '@/data/admin/workers';
import {
  ADMIN_BOOKING_TRANSITIONS,
  INITIAL_ADMIN_BOOKINGS,
} from '@/data/admin/bookings';
import { INITIAL_ADMIN_CATEGORIES } from '@/data/admin/categories';
import { INITIAL_ADMIN_REPORTS } from '@/data/admin/reports';

const AdminContext = createContext(null);

function todayIso() {
  return '2026-12-06';
}

/**
 * Unified local mock state provider for the Admin Console.
 */
export function AdminProvider({ children }) {
  const [customers, setCustomers] = useState(INITIAL_ADMIN_CUSTOMERS);
  const [workers, setWorkers] = useState(INITIAL_ADMIN_WORKERS);
  const [bookings, setBookings] = useState(INITIAL_ADMIN_BOOKINGS);
  const [categories, setCategories] = useState(INITIAL_ADMIN_CATEGORIES);
  const [reports, setReports] = useState(INITIAL_ADMIN_REPORTS);
  const [notifications, setNotifications] = useState(
    INITIAL_ADMIN_NOTIFICATIONS
  );
  const [feedback, setFeedback] = useState(null);

  const showFeedback = useCallback((type, message) => {
    setFeedback({ id: Date.now(), type, message });
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  // Customer actions
  const toggleCustomerStatus = useCallback(
    (customerId) => {
      const target = customers.find((c) => c.id === customerId);
      if (!target) return;
      const nextStatus =
        target.accountStatus === 'Active' ? 'Inactive' : 'Active';

      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customerId ? { ...c, accountStatus: nextStatus } : c
        )
      );
      showFeedback(
        nextStatus === 'Active' ? 'success' : 'neutral',
        `Customer ${target.name} (${customerId}) marked ${nextStatus} (demo state).`
      );
    },
    [customers, showFeedback]
  );

  // Worker verification & status actions
  const approveWorker = useCallback(
    (workerId, note = 'Demo credentials verified by admin.') => {
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === workerId
            ? {
                ...w,
                verificationStatus: 'Verified',
                accountStatus: 'Active',
                documents: w.documents.map((d) => ({
                  ...d,
                  status: 'Reviewed (Demo)',
                })),
                verificationHistory: [
                  ...w.verificationHistory,
                  {
                    date: todayIso(),
                    action: 'Verified',
                    note: note.trim() || 'Demo credentials verified.',
                  },
                ],
              }
            : w
        )
      );
      showFeedback('success', `Worker ${workerId} approved as Verified.`);
    },
    [showFeedback]
  );

  const rejectWorker = useCallback(
    (workerId, reason) => {
      if (!reason?.trim()) return false;
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === workerId
            ? {
                ...w,
                verificationStatus: 'Rejected',
                documents: w.documents.map((d) => ({
                  ...d,
                  status: 'Declined (Demo)',
                })),
                verificationHistory: [
                  ...w.verificationHistory,
                  {
                    date: todayIso(),
                    action: 'Rejected',
                    note: reason.trim(),
                  },
                ],
              }
            : w
        )
      );
      showFeedback('neutral', `Worker ${workerId} verification rejected.`);
      return true;
    },
    [showFeedback]
  );

  const requestWorkerDocuments = useCallback(
    (workerId, note) => {
      const cleanNote =
        note?.trim() || 'Requested clearer trade credential upload (Demo).';
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === workerId
            ? {
                ...w,
                verificationStatus: 'Pending Verification',
                documents: w.documents.map((d) => ({
                  ...d,
                  status: 'Additional Info Requested (Demo)',
                })),
                verificationHistory: [
                  ...w.verificationHistory,
                  {
                    date: todayIso(),
                    action: 'Documents Requested',
                    note: cleanNote,
                  },
                ],
              }
            : w
        )
      );
      showFeedback(
        'neutral',
        `Recorded additional document request for ${workerId} (demo).`
      );
    },
    [showFeedback]
  );

  const suspendWorker = useCallback(
    (workerId, reason) => {
      if (!reason?.trim()) return false;
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === workerId
            ? {
                ...w,
                accountStatus: 'Suspended',
                verificationHistory: [
                  ...w.verificationHistory,
                  {
                    date: todayIso(),
                    action: 'Suspended',
                    note: reason.trim(),
                  },
                ],
              }
            : w
        )
      );
      showFeedback('neutral', `Worker ${workerId} account suspended.`);
      return true;
    },
    [showFeedback]
  );

  const reactivateWorker = useCallback(
    (workerId, note = 'Worker account reactivated by admin (Demo).') => {
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === workerId
            ? {
                ...w,
                accountStatus: 'Active',
                verificationHistory: [
                  ...w.verificationHistory,
                  {
                    date: todayIso(),
                    action: 'Reactivated',
                    note: note.trim(),
                  },
                ],
              }
            : w
        )
      );
      showFeedback('success', `Worker ${workerId} reactivated.`);
    },
    [showFeedback]
  );

  // Booking status oversight (enforces valid transitions)
  const updateBookingStatus = useCallback(
    (bookingId, nextStatus, reason = '') => {
      const target = bookings.find((b) => b.id === bookingId);
      if (!target) return false;

      const allowed = ADMIN_BOOKING_TRANSITIONS[target.bookingStatus] || [];
      if (!allowed.includes(nextStatus)) {
        showFeedback(
          'error',
          `Invalid booking workflow transition: ${target.bookingStatus} -> ${nextStatus}.`
        );
        return false;
      }

      if (nextStatus === 'Cancelled' && !reason.trim()) {
        return false;
      }

      setBookings((prev) =>
        prev.map((b) => {
          if (b.id !== bookingId) return b;
          const nextPaymentStatus =
            nextStatus === 'Completed'
              ? 'Recorded (Demo)'
              : nextStatus === 'Cancelled'
                ? 'Voided (Demo)'
                : b.paymentStatus;
          return {
            ...b,
            bookingStatus: nextStatus,
            paymentStatus: nextPaymentStatus,
            cancellationReason:
              nextStatus === 'Cancelled' ? reason.trim() : b.cancellationReason,
            timeline: [
              ...b.timeline,
              {
                step: nextStatus,
                timestamp: 'Just now',
                note:
                  nextStatus === 'Cancelled'
                    ? `Admin cancelled: ${reason.trim()}`
                    : `Admin updated status to ${nextStatus}.`,
              },
            ],
          };
        })
      );

      showFeedback(
        nextStatus === 'Cancelled' ? 'neutral' : 'success',
        `Booking ${bookingId} updated to ${nextStatus}.`
      );
      return true;
    },
    [bookings, showFeedback]
  );

  // Category CRUD (prefer deactivation over permanent deletion)
  const addCategory = useCallback(
    (data) => {
      const nextNum = categories.length + 1;
      const id = `CAT-${String(nextNum).padStart(2, '0')}`;
      const newCategory = {
        id,
        name: data.name.trim(),
        iconKey: data.iconKey,
        description: data.description.trim(),
        imageUrl: categories[0]?.imageUrl || '',
        workersCount: 0,
        status: data.status || 'Active',
      };
      setCategories((prev) => [newCategory, ...prev]);
      showFeedback('success', `Category "${newCategory.name}" added locally.`);
    },
    [categories, showFeedback]
  );

  const updateCategory = useCallback(
    (categoryId, data) => {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === categoryId
            ? {
                ...c,
                name: data.name.trim(),
                iconKey: data.iconKey,
                description: data.description.trim(),
                status: data.status,
              }
            : c
        )
      );
      showFeedback('success', `Category "${data.name}" updated.`);
    },
    [showFeedback]
  );

  const toggleCategoryStatus = useCallback(
    (categoryId, nextStatus) => {
      const target = categories.find((c) => c.id === categoryId);
      if (!target) return;
      const resolved =
        nextStatus || (target.status === 'Active' ? 'Inactive' : 'Active');

      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? { ...c, status: resolved } : c))
      );
      showFeedback(
        resolved === 'Active' ? 'success' : 'neutral',
        `Category "${target.name}" set to ${resolved}.`
      );
    },
    [categories, showFeedback]
  );

  // Reports & Complaints
  const updateReport = useCallback(
    (reportId, { status, adminNotes, resolutionReason }) => {
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? {
                ...r,
                status,
                adminNotes: adminNotes ?? r.adminNotes,
                resolutionReason: resolutionReason ?? r.resolutionReason,
              }
            : r
        )
      );
      showFeedback('success', `Report ${reportId} updated (${status}).`);
    },
    [showFeedback]
  );

  // Notifications
  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  }, []);

  // Computed live KPIs for Dashboard
  const dashboardMetrics = useMemo(() => {
    const verifiedWorkers = workers.filter(
      (w) => w.verificationStatus === 'Verified'
    ).length;
    const pendingVerifications = workers.filter(
      (w) => w.verificationStatus === 'Pending Verification'
    ).length;
    const pendingBookings = bookings.filter(
      (b) => b.bookingStatus === 'Pending'
    ).length;
    const completedBookings = bookings.filter(
      (b) => b.bookingStatus === 'Completed'
    ).length;
    const cancelledBookings = bookings.filter(
      (b) => b.bookingStatus === 'Cancelled'
    ).length;

    return {
      totalCustomers: customers.length,
      totalWorkers: workers.length,
      verifiedWorkers,
      pendingVerifications,
      totalBookings: bookings.length,
      pendingBookings,
      completedBookings,
      cancelledBookings,
    };
  }, [customers, workers, bookings]);

  const value = useMemo(
    () => ({
      customers,
      workers,
      bookings,
      categories,
      reports,
      notifications,
      dashboardMetrics,
      feedback,
      dismissFeedback,
      toggleCustomerStatus,
      approveWorker,
      rejectWorker,
      requestWorkerDocuments,
      suspendWorker,
      reactivateWorker,
      updateBookingStatus,
      addCategory,
      updateCategory,
      toggleCategoryStatus,
      updateReport,
      markAllNotificationsRead,
      markNotificationRead,
    }),
    [
      customers,
      workers,
      bookings,
      categories,
      reports,
      notifications,
      dashboardMetrics,
      feedback,
      dismissFeedback,
      toggleCustomerStatus,
      approveWorker,
      rejectWorker,
      requestWorkerDocuments,
      suspendWorker,
      reactivateWorker,
      updateBookingStatus,
      addCategory,
      updateCategory,
      toggleCategoryStatus,
      updateReport,
      markAllNotificationsRead,
      markNotificationRead,
    ]
  );

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
