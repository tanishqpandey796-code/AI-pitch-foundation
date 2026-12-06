import { Calendar, Clock, Paperclip, Eye } from 'lucide-react';
import { Badge, Button, Card } from '@/components/common';
import BookingStatusBadge from './BookingStatusBadge';
import CustomerInfoCard from './CustomerInfoCard';

/**
 * Pending booking request card with customer info, schedule, optional attachment preview,
 * estimated price, and Accept / Reject / View Details actions.
 */
export default function BookingRequestCard({
  request,
  onAccept,
  onReject,
  onViewDetails,
  onPreviewAttachment,
}) {
  return (
    <Card className="transition-shadow hover:shadow-elevated">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-wide text-primary">
              {request.id}
            </span>
            <BookingStatusBadge status={request.status} />
            <Badge variant="neutral">{request.serviceCategory}</Badge>
            <span className="text-xs text-ink-secondary">
              &middot; {request.createdAt}
            </span>
          </div>

          <div>
            <h2 className="text-base font-semibold text-ink">
              {request.serviceTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
              {request.description}
            </p>
          </div>

          <CustomerInfoCard
            name={request.customerName}
            photo={request.customerPhoto}
            location={request.customerLocation}
            address={request.address}
            compact
          />

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {request.requestedDate}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              {request.requestedTime}
            </span>
          </div>

          {request.attachmentPreview && (
            <button
              type="button"
              onClick={() => onPreviewAttachment?.(request.attachmentPreview)}
              className="inline-flex items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2 text-left text-xs transition-colors hover:border-primary/40 hover:bg-primary-light/40"
            >
              <img
                src={request.attachmentPreview.url}
                alt={request.attachmentPreview.caption}
                className="h-9 w-12 rounded border border-border object-cover"
              />
              <div>
                <span className="inline-flex items-center gap-1 font-medium text-primary">
                  <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                  Attachment Preview
                </span>
                <span className="block text-[11px] text-ink-secondary">
                  {request.attachmentPreview.caption}
                </span>
              </div>
            </button>
          )}
        </div>

        <div className="flex shrink-0 flex-col justify-between gap-4 border-t border-border pt-4 lg:w-56 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div className="flex items-baseline justify-between lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Estimated Price
            </p>
            <p className="mt-0.5 text-2xl font-bold text-ink">
              ${request.estimatedPrice}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              fullWidth
              onClick={() => onAccept?.(request.id)}
            >
              Accept Request
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={Eye}
                onClick={() => onViewDetails?.(request)}
              >
                Details
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="border border-border text-error hover:bg-error-light hover:text-error"
                onClick={() => onReject?.(request)}
              >
                Reject
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
