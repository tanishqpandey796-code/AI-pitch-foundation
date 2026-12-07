import { Navigate, Route, Routes } from 'react-router-dom';

import { ProtectedRoute, RoleBasedRoute } from '@/components/common';
import CustomerLayout from '@/layouts/CustomerLayout';
import WorkerLayout from '@/layouts/WorkerLayout';
import AdminLayout from '@/layouts/AdminLayout';

import HomePage from '@/pages/auth/HomePage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import NotFoundPage from '@/pages/auth/NotFoundPage';

import CustomerDashboardPage from '@/pages/customer/CustomerDashboardPage';
import CustomerServicesPage from '@/pages/customer/CustomerServicesPage';
import CustomerWorkersPage from '@/pages/customer/CustomerWorkersPage';
import CustomerBookingsPage from '@/pages/customer/CustomerBookingsPage';
import CustomerMessagesPage from '@/pages/customer/CustomerMessagesPage';
import CustomerProfilePage from '@/pages/customer/CustomerProfilePage';

import WorkerDashboardPage from '@/pages/worker/WorkerDashboardPage';
import WorkerRequestsPage from '@/pages/worker/WorkerRequestsPage';
import WorkerBookingsPage from '@/pages/worker/WorkerBookingsPage';
import WorkerMessagesPage from '@/pages/worker/WorkerMessagesPage';
import WorkerServicesPage from '@/pages/worker/WorkerServicesPage';
import WorkerProfilePage from '@/pages/worker/WorkerProfilePage';

import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminCustomersPage from '@/pages/admin/AdminCustomersPage';
import AdminWorkersPage from '@/pages/admin/AdminWorkersPage';
import AdminBookingsPage from '@/pages/admin/AdminBookingsPage';
import AdminPaymentsPage from '@/pages/admin/AdminPaymentsPage';
import AdminCategoriesPage from '@/pages/admin/AdminCategoriesPage';
import AdminReportsPage from '@/pages/admin/AdminReportsPage';

/**
 * Centralized application route table protected by real JWT auth & role guards.
 */
export default function AppRoutes() {
  return (
    <Routes>
      {/* Public & Auth Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Customer Protected Routes */}
      <Route
        path="/customer"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['customer']}>
              <CustomerLayout />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/customer/dashboard" replace />} />
        <Route path="dashboard" element={<CustomerDashboardPage />} />
        <Route path="services" element={<CustomerServicesPage />} />
        <Route path="workers" element={<CustomerWorkersPage />} />
        <Route path="bookings" element={<CustomerBookingsPage />} />
        <Route path="messages" element={<CustomerMessagesPage />} />
        <Route path="messages/:conversationId" element={<CustomerMessagesPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
      </Route>

      {/* Worker Protected Routes */}
      <Route
        path="/worker"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['worker']}>
              <WorkerLayout />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/worker/dashboard" replace />} />
        <Route path="dashboard" element={<WorkerDashboardPage />} />
        <Route path="requests" element={<WorkerRequestsPage />} />
        <Route path="bookings" element={<WorkerBookingsPage />} />
        <Route path="messages" element={<WorkerMessagesPage />} />
        <Route path="messages/:conversationId" element={<WorkerMessagesPage />} />
        <Route path="services" element={<WorkerServicesPage />} />
        <Route path="profile" element={<WorkerProfilePage />} />
      </Route>

      {/* Admin Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['admin']}>
              <AdminLayout />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="workers" element={<AdminWorkersPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
