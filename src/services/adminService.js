import apiClient from './api';

export async function getAdminDashboard() {
  const { data } = await apiClient.get('/admin/dashboard');
  return data.data;
}

export async function listAdminCustomers(params = {}) {
  const { data } = await apiClient.get('/admin/customers', { params });
  return {
    items: data.data || [],
    meta: data.meta || { page: 1, limit: 10, total: 0, totalPages: 1 },
  };
}

export async function updateCustomerStatus(customerId, accountStatus) {
  const { data } = await apiClient.patch(`/admin/customers/${customerId}/status`, {
    accountStatus,
  });
  return data.data;
}

export async function listAdminWorkers(params = {}) {
  const { data } = await apiClient.get('/admin/workers', { params });
  return {
    items: data.data || [],
    meta: data.meta || { page: 1, limit: 10, total: 0, totalPages: 1 },
  };
}

export async function approveWorker(workerId, note) {
  const { data } = await apiClient.patch(`/admin/workers/${workerId}/approve`, {
    note,
  });
  return data.data;
}

export async function rejectWorker(workerId, reason) {
  const { data } = await apiClient.patch(`/admin/workers/${workerId}/reject`, {
    reason,
  });
  return data.data;
}

export async function requestWorkerDocuments(workerId, reason) {
  const { data } = await apiClient.patch(
    `/admin/workers/${workerId}/request-documents`,
    { reason }
  );
  return data.data;
}

export async function suspendWorker(workerId, reason) {
  const { data } = await apiClient.patch(`/admin/workers/${workerId}/suspend`, {
    reason,
  });
  return data.data;
}

export async function listAdminBookings(params = {}) {
  const { data } = await apiClient.get('/admin/bookings', { params });
  return {
    items: data.data || [],
    meta: data.meta || { page: 1, limit: 10, total: 0, totalPages: 1 },
  };
}

export async function listAdminPayments(params = {}) {
  const { data } = await apiClient.get('/admin/payments', { params });
  return {
    items: data.data || [],
    meta: data.meta || { page: 1, limit: 20, total: 0, totalPages: 1 },
  };
}

export async function cancelBookingAsAdmin(bookingId, reason) {
  const { data } = await apiClient.patch(`/admin/bookings/${bookingId}/cancel`, {
    reason,
  });
  return data.data;
}

export async function createAdminCategory(payload) {
  const { data } = await apiClient.post('/admin/categories', payload);
  return data.data;
}

export async function updateAdminCategory(categoryId, payload) {
  const { data } = await apiClient.put(
    `/admin/categories/${categoryId}`,
    payload
  );
  return data.data;
}

export async function updateAdminCategoryStatus(categoryId, isActive) {
  const { data } = await apiClient.patch(
    `/admin/categories/${categoryId}/status`,
    { isActive }
  );
  return data.data;
}

export async function listAdminReports(params = {}) {
  const { data } = await apiClient.get('/admin/reports', { params });
  return data.data || [];
}

export async function updateAdminReportStatus(reportId, payload) {
  const { data } = await apiClient.patch(
    `/admin/reports/${reportId}/status`,
    payload
  );
  return data.data;
}
