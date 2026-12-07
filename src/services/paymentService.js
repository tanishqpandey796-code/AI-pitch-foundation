import apiClient from './api';

export async function createRazorpayOrder(bookingId) {
  const { data } = await apiClient.post('/payments/razorpay/order', {
    bookingId,
  });
  return data.data;
}

export async function verifyRazorpayPayment(payload) {
  const { data } = await apiClient.post('/payments/razorpay/verify', payload);
  return data.data;
}

export async function selectCashPayment(bookingId) {
  const { data } = await apiClient.post(`/payments/booking/${bookingId}/cash`);
  return data.data;
}

export async function confirmCashCollected(paymentId) {
  const { data } = await apiClient.patch(`/payments/${paymentId}/cash-collected`);
  return data.data;
}

export async function getPaymentByBookingId(bookingId) {
  const { data } = await apiClient.get(`/payments/booking/${bookingId}`);
  return data.data;
}

export async function getPaymentById(paymentId) {
  const { data } = await apiClient.get(`/payments/${paymentId}`);
  return data.data;
}
