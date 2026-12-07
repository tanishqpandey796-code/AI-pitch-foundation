import { Badge } from '@/components/common';

const STATUS_MAP = {
  active: { label: 'Active', variant: 'success' },
  inactive: { label: 'Inactive', variant: 'neutral' },
  suspended: { label: 'Suspended', variant: 'error' },
  verified: { label: 'Verified', variant: 'success' },
  pending: { label: 'Pending Verification', variant: 'primary' },
  documents_requested: { label: 'Documents Requested', variant: 'secondary' },
  rejected: { label: 'Rejected', variant: 'error' },
  PENDING: { label: 'Pending', variant: 'primary' },
  ACCEPTED: { label: 'Accepted', variant: 'secondary' },
  CONFIRMED: { label: 'Confirmed', variant: 'success' },
  IN_PROGRESS: { label: 'In Progress', variant: 'secondary' },
  COMPLETED: { label: 'Completed', variant: 'neutral' },
  CANCELLED: { label: 'Cancelled', variant: 'error' },
  REJECTED: { label: 'Rejected', variant: 'error' },
  OPEN: { label: 'Open', variant: 'error' },
  UNDER_REVIEW: { label: 'Under Review', variant: 'primary' },
  RESOLVED: { label: 'Resolved', variant: 'success' },
  CREATED: { label: 'Order Created', variant: 'primary' },
  AUTHORIZED: { label: 'Authorized', variant: 'secondary' },
  CAPTURED: { label: 'Paid (Razorpay)', variant: 'success' },
  RECORDED: { label: 'Cash Collected', variant: 'success' },
  FAILED: { label: 'Failed', variant: 'error' },
  REFUNDED: { label: 'Refunded', variant: 'neutral' },
  true: { label: 'Active', variant: 'success' },
  false: { label: 'Inactive', variant: 'neutral' },
};

export default function StatusBadge({ status, className }) {
  const key = String(status ?? '');
  const resolved = STATUS_MAP[key] || {
    label: key || 'Unknown',
    variant: 'neutral',
  };

  return (
    <Badge variant={resolved.variant} dot className={className}>
      {resolved.label}
    </Badge>
  );
}
