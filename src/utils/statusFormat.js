export const BOOKING_STATUS_LABEL = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

export const BOOKING_STATUS_BADGE_VARIANT = {
  PENDING: 'primary',
  ACCEPTED: 'secondary',
  CONFIRMED: 'success',
  IN_PROGRESS: 'secondary',
  COMPLETED: 'neutral',
  REJECTED: 'error',
  CANCELLED: 'error',
};

export const PAYMENT_STATUS_LABEL = {
  PENDING: 'Pending Payment',
  CREATED: 'Order Created',
  AUTHORIZED: 'Authorized (Pending Capture)',
  CAPTURED: 'Paid (Captured)',
  FAILED: 'Payment Failed',
  REFUNDED: 'Refunded',
  RECORDED: 'Paid (Cash)',
  CANCELLED: 'Cancelled',
};

export const PAYMENT_STATUS_BADGE_VARIANT = {
  PENDING: 'primary',
  CREATED: 'primary',
  AUTHORIZED: 'secondary',
  CAPTURED: 'success',
  FAILED: 'error',
  REFUNDED: 'neutral',
  RECORDED: 'success',
  CANCELLED: 'neutral',
};

export function formatBookingStatus(status) {
  return BOOKING_STATUS_LABEL[status] || status || 'Unknown';
}

export function formatPaymentStatus(status) {
  return PAYMENT_STATUS_LABEL[status] || status || 'Pending Payment';
}

export function formatPaymentMethod(method) {
  if (method === 'RAZORPAY') return 'Online (Razorpay)';
  if (method === 'UPI') return 'UPI';
  if (method === 'CASH') return 'Cash';
  return method || 'Cash';
}

export function formatAccountStatus(status) {
  if (!status) return 'Unknown';
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

export function formatVerificationStatus(status) {
  const map = {
    pending: 'Pending Verification',
    verified: 'Verified',
    rejected: 'Rejected',
    documents_requested: 'Docs Requested',
  };
  return map[status] || status || 'Pending';
}
