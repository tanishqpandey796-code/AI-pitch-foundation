import { Badge } from '@/components/common';

const STATUS_VARIANTS = {
  Active: 'success',
  Inactive: 'neutral',
  Verified: 'success',
  'Pending Verification': 'primary',
  Rejected: 'error',
  Suspended: 'error',
  Pending: 'primary',
  Accepted: 'secondary',
  Confirmed: 'success',
  'In Progress': 'secondary',
  Completed: 'neutral',
  Cancelled: 'error',
  Open: 'error',
  'Under Review': 'primary',
  Resolved: 'success',
};

/**
 * Uniform status pill across all Admin entities.
 */
export default function StatusBadge({ status, className }) {
  return (
    <Badge
      variant={STATUS_VARIANTS[status] || 'neutral'}
      dot
      className={className}
    >
      {status}
    </Badge>
  );
}
