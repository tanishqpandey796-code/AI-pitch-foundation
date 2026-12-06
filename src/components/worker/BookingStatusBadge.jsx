import { Badge } from '@/components/common';

const STATUS_VARIANT_MAP = {
  Pending: 'primary',
  Accepted: 'secondary',
  Confirmed: 'success',
  Upcoming: 'primary',
  'In Progress': 'secondary',
  Completed: 'neutral',
  Cancelled: 'error',
  Rejected: 'error',
};

/**
 * Uniform status badge across Worker requests, bookings, and detail modals.
 */
export default function BookingStatusBadge({ status, className }) {
  return (
    <Badge
      variant={STATUS_VARIANT_MAP[status] || 'neutral'}
      dot
      className={className}
    >
      {status}
    </Badge>
  );
}
