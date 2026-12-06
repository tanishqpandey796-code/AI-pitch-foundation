import { Calendar, Mail, Phone } from 'lucide-react';
import { Button, Modal } from '@/components/common';
import { buildInitialsAvatar } from '@/utils/avatars';
import StatusBadge from './StatusBadge';

export default function CustomerDetailsModal({
  customer,
  bookings = [],
  isOpen,
  onClose,
  onToggleStatus,
}) {
  if (!customer) return null;

  const isActive = customer.accountStatus === 'active';
  const avatarUrl =
    customer.avatarUrl || buildInitialsAvatar(customer.name, '#EBF1F8', '#173B68');
  const joinedLabel = customer.createdAt
    ? new Date(customer.createdAt).toLocaleDateString()
    : 'N/A';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={customer.name}
      description="Customer account record and booking activity"
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant={isActive ? 'danger' : 'primary'}
            onClick={() => {
              onClose();
              onToggleStatus?.(customer);
            }}
          >
            {isActive ? 'Deactivate Account' : 'Activate Account'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4">
          <img
            src={avatarUrl}
            alt={customer.name}
            className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-ink">{customer.name}</h3>
              <StatusBadge status={customer.accountStatus} />
            </div>
            <p className="mt-1 text-xs text-ink-secondary">
              Registered {joinedLabel} &middot; {bookings.length} total bookings
            </p>
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border border-border bg-background p-4 text-xs sm:grid-cols-2">
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="truncate">{customer.email}</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Phone className="h-4 w-4 text-secondary" aria-hidden="true" />
            <span>{customer.phone || 'Not provided'}</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary sm:col-span-2">
            <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Joined {joinedLabel}</span>
          </span>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Recent Booking History
          </h4>
          {bookings.length > 0 ? (
            <div className="mt-2.5 divide-y divide-border rounded-xl border border-border">
              {bookings.slice(0, 6).map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-primary">{item.bookingCode}</span>{' '}
                    <span className="font-medium text-ink">{item.serviceTitle}</span>
                    <p className="mt-0.5 text-ink-secondary">
                      {item.scheduledDate
                        ? new Date(item.scheduledDate).toLocaleDateString()
                        : 'TBD'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-ink">
                      Rs. {Number(item.finalPrice ?? item.estimatedPrice ?? 0).toLocaleString()}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-ink-secondary">
              No bookings recorded for this customer yet.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
