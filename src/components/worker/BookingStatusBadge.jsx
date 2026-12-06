import { Badge } from '@/components/common';
import {
  BOOKING_STATUS_BADGE_VARIANT,
  formatBookingStatus,
} from '@/utils/statusFormat';

export default function BookingStatusBadge({ status, className }) {
  return (
    <Badge
      variant={BOOKING_STATUS_BADGE_VARIANT[status] || 'neutral'}
      dot
      className={className}
    >
      {formatBookingStatus(status)}
    </Badge>
  );
}
