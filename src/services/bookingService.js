import apiClient from './api';

export async function createBooking(payload) {
  const { data } = await apiClient.post('/bookings', payload);
  return data.data;
}

export async function listBookings(params = {}) {
  const { data } = await apiClient.get('/bookings', { params });
  return {
    items: data.data || [],
    meta: data.meta || { page: 1, limit: 10, total: 0, totalPages: 1 },
  };
}

export async function getBookingById(id) {
  const { data } = await apiClient.get(`/bookings/${id}`);
  return data.data;
}

export async function confirmBooking(id) {
  const { data } = await apiClient.patch(`/bookings/${id}/confirm`);
  return data.data;
}

export async function cancelBooking(id, reason) {
  const { data } = await apiClient.patch(`/bookings/${id}/cancel`, { reason });
  return data.data;
}

// Worker booking endpoints
export async function listWorkerRequests() {
  const { data } = await apiClient.get('/worker/bookings/requests');
  return data.data || [];
}

export async function acceptWorkerBooking(id) {
  const { data } = await apiClient.patch(`/worker/bookings/${id}/accept`);
  return data.data;
}

export async function rejectWorkerBooking(id, reason) {
  const { data } = await apiClient.patch(`/worker/bookings/${id}/reject`, {
    reason,
  });
  return data.data;
}

export async function startWorkerBooking(id) {
  const { data } = await apiClient.patch(`/worker/bookings/${id}/start`);
  return data.data;
}

export async function completeWorkerBooking(id, payload = {}) {
  const { data } = await apiClient.patch(
    `/worker/bookings/${id}/complete`,
    payload
  );
  return data.data;
}
