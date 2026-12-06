import { Calendar, Clock, Eye } from 'lucide-react';
import { Badge, Button, Card } from '@/components/common';
import BookingStatusBadge from './BookingStatusBadge';
import CustomerInfoCard from './CustomerInfoCard';

export default function BookingRequestCard({
  request,
  onAccept,
  onReject,
  onViewDetails,
  busy = false,
}) {
  const scheduledLabel = request.scheduledDate
    ? new Date(request.scheduledDate).toLocaleDateString()
    : 'TBD';
  const createdLabel = request.createdAt
    ? new Date(request.createdAt).toLocaleDateString()
    : '';

  return (
    <Card className="transition-shadow hover:shadow-elevated">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-wide text-primary">
              {request.bookingCode}
            </span>
            <BookingStatusBadge status={request.status} />
            {request.category?.name && (
              <Badge variant="neutral">{request.category.name}</Badge>
            )}
            {createdLabel && (
              <span className="text-xs text-ink-secondary">
                &middot; Requested {createdLabel}
              </span>
            )}
          </div>

          <div>
            <h2 className="text-base font-semibold text-ink">
              {request.serviceTitle}
            </h2>
            {request.description && (
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                {request.description}
              </p>
            )}
          </div>

          <CustomerInfoCard
            name={request.customer?.name || 'Customer'}
            photo={request.customer?.avatarUrl}
            address={request.serviceAddress}
            phone={request.customer?.phone}
            compact
          />

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {scheduledLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              {request.timeSlot}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col justify-between gap-4 border-t border-border pt-4 lg:w-56 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div className="flex items-baseline justify-between lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Estimated Price
            </p>
            <p className="mt-0.5 text-2xl font-bold text-ink">
              Rs. {Number(request.estimatedPrice ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              fullWidth
              disabled={busy}
              onClick={() => onAccept?.(request._id)}
            >
              {busy ? 'Processing...' : 'Accept Request'}
            </Button>
            <Button
              variant="outline"
              fullWidth
              disabled={busy}
              className="border-error/30 text-error hover:bg-error-light"
              onClick={() => onReject?.(request)}
            >
              Reject Request
            </Button>
            <Button
              variant="ghost"
              size="sm"
              fullWidth
              leftIcon={Eye}
              onClick={() => onViewDetails?.(request)}
            >
              View Details
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
