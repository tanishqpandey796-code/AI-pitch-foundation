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
  approveWorker as approveWorkerApi,
  cancelBookingAsAdmin,
  createAdminCategory,
  getAdminDashboard,
  listAdminBookings,
  listAdminCustomers,
  listAdminReports,
  listAdminWorkers,
  rejectWorker as rejectWorkerApi,
  requestWorkerDocuments as requestWorkerDocsApi,
  suspendWorker as suspendWorkerApi,
  updateAdminCategory,
  updateAdminCategoryStatus,
  updateAdminReportStatus,
  updateCustomerStatus,
} from '../services/adminService';
import { confirmCashCollected } from '../services/paymentService';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const { user } = useAuth();
  const [dashboardStats, setDashboardStats] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const showFeedback = useCallback((type, message) => {
    setFeedback({ id: Date.now(), type, message });
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError('');
    try {
      const [
        statsData,
        customersResult,
        workersResult,
        bookingsResult,
        categoriesData,
        reportsData,
      ] = await Promise.all([
        getAdminDashboard(),
        listAdminCustomers({ limit: 50 }),
        listAdminWorkers({ limit: 50 }),
        listAdminBookings({ limit: 50 }),
        listCategories({ includeInactive: true }),
        listAdminReports(),
      ]);

      setDashboardStats(statsData || null);
      setCustomers(Array.isArray(customersResult?.items) ? customersResult.items : []);
      setWorkers(Array.isArray(workersResult?.items) ? workersResult.items : []);
      setBookings(Array.isArray(bookingsResult?.items) ? bookingsResult.items : []);
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      setReports(Array.isArray(reportsData) ? reportsData : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin console data.'));
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const toggleCustomerStatus = useCallback(
    async (customerId) => {
      const target = customers.find((c) => c._id === customerId);
      if (!target) return null;
      const nextStatus = target.accountStatus === 'active' ? 'inactive' : 'active';
      try {
        const updated = await updateCustomerStatus(customerId, nextStatus);
        await loadAdminData();
        showFeedback(
          nextStatus === 'active' ? 'success' : 'neutral',
          `Customer ${target.name} marked as ${nextStatus}.`
        );
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to update customer status.');
        showFeedback('error', message);
        throw err;
      }
    },
    [customers, loadAdminData, showFeedback]
  );

  const moderateWorker = useCallback(
    async (workerId, actionType, noteOrReason = '') => {
      try {
        let updated;
        if (actionType === 'approve' || actionType === 'reactivate') {
          updated = await approveWorkerApi(workerId, noteOrReason);
          showFeedback('success', 'Worker verified and activated successfully.');
        } else if (actionType === 'reject') {
          updated = await rejectWorkerApi(workerId, noteOrReason);
          showFeedback('neutral', 'Worker verification rejected.');
        } else if (actionType === 'docs') {
          updated = await requestWorkerDocsApi(workerId, noteOrReason);
          showFeedback('neutral', 'Additional documents requested from worker.');
        } else if (actionType === 'suspend') {
          updated = await suspendWorkerApi(workerId, noteOrReason);
          showFeedback('neutral', 'Worker account suspended.');
        } else {
          throw new Error(`Unsupported worker action: ${actionType}`);
        }
        await loadAdminData();
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Worker moderation action failed.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadAdminData, showFeedback]
  );

  const cancelBooking = useCallback(
    async (bookingId, reason) => {
      try {
        const updated = await cancelBookingAsAdmin(bookingId, reason);
        await loadAdminData();
        showFeedback('neutral', `Booking ${updated.bookingCode || ''} cancelled.`);
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to cancel booking.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadAdminData, showFeedback]
  );

  const addCategory = useCallback(
    async (payload) => {
      try {
        const created = await createAdminCategory(payload);
        await loadAdminData();
        showFeedback('success', `Category "${created.name}" created.`);
        return created;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to create category.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadAdminData, showFeedback]
  );

  const editCategory = useCallback(
    async (categoryId, payload) => {
      try {
        const updated = await updateAdminCategory(categoryId, payload);
        await loadAdminData();
        showFeedback('success', `Category "${updated.name}" updated.`);
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to update category.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadAdminData, showFeedback]
  );

  const toggleCategoryStatus = useCallback(
    async (categoryId) => {
      const target = categories.find((c) => c._id === categoryId);
      if (!target) return null;
      const nextActive = target.isActive === false;
      try {
        const updated = await updateAdminCategoryStatus(categoryId, nextActive);
        await loadAdminData();
        showFeedback(
          nextActive ? 'success' : 'neutral',
          `Category "${target.name}" ${nextActive ? 'activated' : 'deactivated'}.`
        );
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to update category status.');
        showFeedback('error', message);
        throw err;
      }
    },
    [categories, loadAdminData, showFeedback]
  );

  const updateReportStatus = useCallback(
    async (reportId, payload) => {
      try {
        const updated = await updateAdminReportStatus(reportId, payload);
        await loadAdminData();
        showFeedback('success', `Report ${updated.reportCode || ''} updated.`);
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to update report.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadAdminData, showFeedback]
  );

  const confirmCashCollection = useCallback(
    async (paymentId) => {
      try {
        const updated = await confirmCashCollected(paymentId);
        await loadAdminData();
        showFeedback('success', 'Cash payment marked as collected.');
        return updated;
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to confirm cash payment.');
        showFeedback('error', message);
        throw err;
      }
    },
    [loadAdminData, showFeedback]
  );

  const stats = useMemo(() => {
    const completedRevenue = bookings
      .filter((b) => b.status === 'COMPLETED')
      .reduce((sum, b) => sum + Number(b.finalPrice ?? b.estimatedPrice ?? 0), 0);

    return {
      totalCustomers: dashboardStats?.totalCustomers ?? customers.length,
      totalWorkers: dashboardStats?.totalWorkers ?? workers.length,
      verifiedWorkers:
        dashboardStats?.verifiedWorkers ??
        workers.filter((w) => w.verificationStatus === 'verified').length,
      pendingVerifications:
        dashboardStats?.pendingVerifications ??
        workers.filter((w) => w.verificationStatus === 'pending').length,
      totalBookings: dashboardStats?.totalBookings ?? bookings.length,
      pendingBookings:
        dashboardStats?.pendingBookings ??
        bookings.filter((b) => b.status === 'PENDING').length,
      completedBookings:
        dashboardStats?.completedBookings ??
        bookings.filter((b) => b.status === 'COMPLETED').length,
      cancelledBookings:
        dashboardStats?.cancelledBookings ??
        bookings.filter((b) => b.status === 'CANCELLED').length,
      openReports:
        dashboardStats?.openReports ??
        reports.filter((r) => r.status === 'OPEN' || r.status === 'UNDER_REVIEW').length,
      completedRevenue,
    };
  }, [dashboardStats, customers, workers, bookings, reports]);

  const value = useMemo(
    () => ({
      stats,
      customers,
      workers,
      bookings,
      categories,
      reports,
      notifications: [],
      loading,
      error,
      feedback,
      reloadAdminData: loadAdminData,
      showFeedback,
      dismissFeedback,
      toggleCustomerStatus,
      moderateWorker,
      cancelBooking,
      addCategory,
      editCategory,
      toggleCategoryStatus,
      updateReportStatus,
      confirmCashCollection,
    }),
    [
      stats,
      customers,
      workers,
      bookings,
      categories,
      reports,
      loading,
      error,
      feedback,
      loadAdminData,
      showFeedback,
      dismissFeedback,
      toggleCustomerStatus,
      moderateWorker,
      cancelBooking,
      addCategory,
      editCategory,
      toggleCategoryStatus,
      updateReportStatus,
      confirmCashCollection,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin must be used inside AdminProvider');
  }
  return ctx;
}
