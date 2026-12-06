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

export function formatBookingStatus(status) {
  return BOOKING_STATUS_LABEL[status] || status || 'Unknown';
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
