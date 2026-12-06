import { Calendar, Mail, MapPin, Phone } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/common';
import StatusBadge from './StatusBadge';

/**
 * Customer inspection modal displaying masked contact info and mock booking history.
 */
export default function CustomerDetailsModal({
  customer,
  isOpen,
  onClose,
  onToggleStatus,
}) {
  if (!customer) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${customer.name} (${customer.id})`}
      description="Demo customer record — masked contact details and booking history"
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant={customer.accountStatus === 'Active' ? 'danger' : 'primary'}
            onClick={() => {
              onClose();
              onToggleStatus?.(customer);
            }}
          >
            {customer.accountStatus === 'Active'
              ? 'Deactivate Account'
              : 'Activate Account'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4">
          <img
            src={customer.photo}
            alt={customer.name}
            className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-ink">
                {customer.name}
              </h3>
              <StatusBadge status={customer.accountStatus} />
            </div>
            <p className="mt-1 text-xs text-ink-secondary">
              Registered {customer.registrationDate} &middot;{' '}
              {customer.totalBookings} total bookings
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
            <span>{customer.mobile}</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
            <span>{customer.location}</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Joined {customer.registrationDate}</span>
          </span>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Recent Booking History (Demo)
          </h4>
          {customer.bookingHistory?.length ? (
            <div className="mt-2.5 divide-y divide-border rounded-xl border border-border">
              {customer.bookingHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-primary">{item.id}</span>{' '}
                    <span className="font-medium text-ink">{item.service}</span>
                    <p className="mt-0.5 text-ink-secondary">{item.date}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-ink">
                      ${item.amount}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 rounded-lg border border-dashed border-border p-4 text-center text-xs text-ink-secondary">
              No demo booking history recorded for this customer.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
