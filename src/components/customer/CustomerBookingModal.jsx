import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Calendar, Clock } from 'lucide-react';
import { Badge, Button, Input, Modal, Select } from '@/components/common';
import { MOCK_WORKERS, SERVICE_CATEGORIES } from '@/data/customerMockData';
import { useCustomer } from '@/context/CustomerContext';

const TIME_SLOTS = [
  { value: '09:00 AM - 11:00 AM', label: '09:00 AM - 11:00 AM' },
  { value: '11:00 AM - 01:00 PM', label: '11:00 AM - 01:00 PM' },
  { value: '02:00 PM - 04:00 PM', label: '02:00 PM - 04:00 PM' },
  { value: '04:00 PM - 06:00 PM', label: '04:00 PM - 06:00 PM' },
];

/**
 * Shared direct booking modal accessible from Dashboard, Services, Workers, and Bookings.
 */
export default function CustomerBookingModal() {
  const { bookingModal, closeBookingModal, createBooking, profile } =
    useCustomer();

  const defaultAddress =
    profile.addresses.find((a) => a.isDefault)?.street ||
    profile.addresses[0]?.street ||
    '';

  const [form, setForm] = useState({
    category: 'Electrician',
    serviceTitle: '',
    workerId: '',
    date: '2026-12-09',
    timeSlot: TIME_SLOTS[0].value,
    address: defaultAddress,
    notes: '',
  });
  const [createdBooking, setCreatedBooking] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!bookingModal.isOpen) return;
    setCreatedBooking(null);
    setErrors({});
    const matchedWorker = MOCK_WORKERS.find(
      (w) => w.id === bookingModal.workerId
    );
    const nextCategory =
      bookingModal.category || matchedWorker?.category || 'Electrician';

    setForm({
      category: nextCategory,
      serviceTitle: bookingModal.serviceTitle || `${nextCategory} Service Visit`,
      workerId: bookingModal.workerId || '',
      date: '2026-12-09',
      timeSlot: TIME_SLOTS[0].value,
      address: defaultAddress,
      notes: '',
    });
  }, [bookingModal, defaultAddress]);

  const categoryWorkers = MOCK_WORKERS.filter(
    (w) => w.category === form.category
  );

  const workerOptions = [
    { value: '', label: 'Best available verified professional' },
    ...(categoryWorkers.length > 0 ? categoryWorkers : MOCK_WORKERS).map(
      (w) => ({
        value: w.id,
        label: `${w.name} — ${w.profession} (From $${w.startingPrice})`,
      })
    ),
  ];

  const categoryOptions = SERVICE_CATEGORIES.map((c) => ({
    value: c.name,
    label: c.name,
  }));

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => {
      if (name === 'category') {
        return {
          ...prev,
          category: value,
          serviceTitle: `${value} Service Visit`,
          workerId: '',
        };
      }
      return { ...prev, [name]: value };
    });
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.serviceTitle.trim()) {
      nextErrors.serviceTitle = 'Please provide a short service summary.';
    }
    if (!form.date) {
      nextErrors.date = 'Please select a preferred date.';
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      nextErrors.address = 'Please enter a complete service address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    const booking = createBooking({
      ...form,
      serviceTitle: form.serviceTitle.trim(),
      address: form.address.trim(),
      notes: form.notes.trim(),
    });
    setCreatedBooking(booking);
  };

  return (
    <Modal
      isOpen={bookingModal.isOpen}
      onClose={closeBookingModal}
      title={createdBooking ? 'Booking Request Sent' : 'Request Direct Service'}
      description={
        createdBooking
          ? 'Your request has been added to My Bookings (mock preview).'
          : 'Connect directly with a verified local professional—no intermediary fees.'
      }
      size="md"
    >
      {createdBooking ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-success/25 bg-success-light p-4">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-success"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-ink">
                {createdBooking.serviceTitle}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                Booking ID <strong>{createdBooking.id}</strong> assigned to{' '}
                <strong>{createdBooking.workerName}</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-background p-3.5 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
              {createdBooking.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-secondary" aria-hidden="true" />
              {createdBooking.timeSlot}
            </span>
            <Badge variant="primary">{createdBooking.status}</Badge>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={closeBookingModal}>
              Close
            </Button>
            <Button
              as={Link}
              to="/customer/bookings"
              variant="primary"
              onClick={closeBookingModal}
            >
              View My Bookings
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Service Category"
              name="category"
              options={categoryOptions}
              value={form.category}
              onChange={handleChange}
              required
            />
            <Input
              label="Service Summary"
              name="serviceTitle"
              value={form.serviceTitle}
              error={errors.serviceTitle}
              onChange={(event) => {
                if (errors.serviceTitle) {
                  setErrors((prev) => ({ ...prev, serviceTitle: undefined }));
                }
                handleChange(event);
              }}
              placeholder="e.g. Outlet & Breaker Check"
              required
            />
          </div>

          <Select
            label="Preferred Professional"
            name="workerId"
            options={workerOptions}
            value={form.workerId}
            onChange={handleChange}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Preferred Date"
              name="date"
              type="date"
              value={form.date}
              error={errors.date}
              onChange={(event) => {
                if (errors.date) {
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }
                handleChange(event);
              }}
              required
            />
            <Select
              label="Arrival Window"
              name="timeSlot"
              options={TIME_SLOTS}
              value={form.timeSlot}
              onChange={handleChange}
              required
            />
          </div>

          <Input
            label="Service Address"
            name="address"
            value={form.address}
            error={errors.address}
            onChange={(event) => {
              if (errors.address) {
                setErrors((prev) => ({ ...prev, address: undefined }));
              }
              handleChange(event);
            }}
            placeholder="Street address, apartment or unit"
            required
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="booking-notes" className="text-sm font-medium text-ink">
              Job Details (Optional)
            </label>
            <textarea
              id="booking-notes"
              name="notes"
              rows={3}
              value={form.notes}
              onChange={handleChange}
              placeholder="Briefly describe the issue or access instructions..."
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button variant="outline" onClick={closeBookingModal}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Booking Request
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
