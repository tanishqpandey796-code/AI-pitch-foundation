import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Calendar, Clock, AlertCircle } from 'lucide-react';
import { Badge, Button, Input, Modal, Select } from '@/components/common';
import { useCustomer } from '@/context/CustomerContext';
import { getApiErrorMessage } from '@/services/api';

const TIME_SLOTS = [
  { value: '09:00 AM - 11:00 AM', label: '09:00 AM - 11:00 AM' },
  { value: '11:00 AM - 01:00 PM', label: '11:00 AM - 01:00 PM' },
  { value: '02:00 PM - 04:00 PM', label: '02:00 PM - 04:00 PM' },
  { value: '04:00 PM - 06:00 PM', label: '04:00 PM - 06:00 PM' },
];

const PAYMENT_OPTIONS = [
  { value: 'CASH', label: 'Cash on Completion' },
  { value: 'UPI', label: 'UPI on Completion (Metadata Record)' },
];

/**
 * Real API-connected booking request modal backed by POST /api/v1/bookings.
 */
export default function CustomerBookingModal() {
  const {
    bookingModal,
    closeBookingModal,
    createBooking,
    addresses,
    categories,
    workers,
  } = useCustomer();

  const defaultAddr =
    addresses.find((a) => a.isDefault) || addresses[0] || null;
  const defaultAddressString = defaultAddr
    ? `${defaultAddr.street}, ${defaultAddr.area}`
    : '';

  const [form, setForm] = useState({
    categoryId: '',
    serviceTitle: '',
    workerId: '',
    scheduledDate: '2026-12-10',
    timeSlot: TIME_SLOTS[0].value,
    addressId: '',
    serviceAddress: '',
    paymentMethod: 'CASH',
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    if (!bookingModal.isOpen) return;
    setCreatedBooking(null);
    setErrors({});
    setServerError('');

    const preselectedWorker = workers.find(
      (w) => w._id === bookingModal.workerId || w.user?._id === bookingModal.workerId
    );
    const initialCategoryId =
      bookingModal.categoryId ||
      preselectedWorker?.categories?.[0]?._id ||
      categories[0]?._id ||
      '';

    const matchingWorkers = workers.filter(
      (w) =>
        w.isAvailable &&
        (!initialCategoryId ||
          w.categories?.some((c) => (c._id || c) === initialCategoryId))
    );

    const initialWorkerId =
      preselectedWorker?._id || matchingWorkers[0]?._id || '';

    const catObj = categories.find((c) => c._id === initialCategoryId);

    setForm({
      categoryId: initialCategoryId,
      serviceTitle:
        bookingModal.serviceTitle ||
        (catObj ? `${catObj.name} Service Visit` : ''),
      workerId: initialWorkerId,
      scheduledDate: '2026-12-10',
      timeSlot: TIME_SLOTS[0].value,
      addressId: defaultAddr?._id || '',
      serviceAddress: defaultAddressString,
      paymentMethod: 'CASH',
      description: '',
    });
  }, [bookingModal, categories, workers, defaultAddr, defaultAddressString]);

  const categoryWorkers = workers.filter(
    (w) =>
      w.isAvailable &&
      (!form.categoryId ||
        w.categories?.some((c) => (c._id || c) === form.categoryId))
  );

  const workerOptions = [
    ...(categoryWorkers.length === 0
      ? [{ value: '', label: 'No available verified workers in this category' }]
      : [
          { value: '', label: 'Select a verified professional' },
          ...categoryWorkers.map((w) => ({
            value: w._id,
            label: `${w.user?.name || 'Professional'} — ${w.profession} (From $${w.startingPrice ?? 40})`,
          })),
        ]),
  ];

  const categoryOptions = [
    ...(categories.length === 0
      ? [{ value: '', label: 'No categories available' }]
      : categories.map((c) => ({ value: c._id, label: c.name }))),
  ];

  const handleCategoryChange = (event) => {
    const nextCatId = event.target.value;
    const catObj = categories.find((c) => c._id === nextCatId);
    const firstMatchingWorker = workers.find(
      (w) =>
        w.isAvailable &&
        w.categories?.some((c) => (c._id || c) === nextCatId)
    );

    setForm((prev) => ({
      ...prev,
      categoryId: nextCatId,
      serviceTitle: catObj ? `${catObj.name} Service Visit` : prev.serviceTitle,
      workerId: firstMatchingWorker?._id || '',
    }));
    setErrors((prev) => ({ ...prev, categoryId: undefined, workerId: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.categoryId) nextErrors.categoryId = 'Select a service category.';
    if (!form.workerId) {
      nextErrors.workerId = 'Select an available verified professional.';
    }
    if (!form.serviceTitle.trim() || form.serviceTitle.trim().length < 3) {
      nextErrors.serviceTitle = 'Service summary must be at least 3 characters.';
    }
    if (!form.scheduledDate) {
      nextErrors.scheduledDate = 'Select a preferred date.';
    }
    if (!form.serviceAddress.trim() || form.serviceAddress.trim().length < 5) {
      nextErrors.serviceAddress = 'Enter a complete service address (min 5 chars).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate() || submitting) return;

    setSubmitting(true);
    setServerError('');
    try {
      const payload = {
        workerId: form.workerId,
        categoryId: form.categoryId,
        ...(form.addressId ? { addressId: form.addressId } : {}),
        serviceAddress: form.serviceAddress.trim(),
        serviceTitle: form.serviceTitle.trim(),
        description: form.description.trim(),
        scheduledDate: form.scheduledDate,
        timeSlot: form.timeSlot,
        paymentMethod: form.paymentMethod,
      };
      const created = await createBooking(payload);
      setCreatedBooking(created);
    } catch (error) {
      setServerError(
        getApiErrorMessage(error, 'Failed to submit booking request.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={bookingModal.isOpen}
      onClose={closeBookingModal}
      title={createdBooking ? 'Booking Request Sent' : 'Request Direct Service'}
      description={
        createdBooking
          ? 'Your request has been saved to the backend and sent to the selected worker.'
          : 'Connect directly with a verified local professional.'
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
                Booking Code{' '}
                <strong>{createdBooking.bookingCode || createdBooking._id}</strong>{' '}
                created with status <strong>{createdBooking.status}</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-background p-3.5 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
              {createdBooking.scheduledDate}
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
              name="categoryId"
              options={categoryOptions}
              value={form.categoryId}
              error={errors.categoryId}
              onChange={handleCategoryChange}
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
                setForm((prev) => ({ ...prev, serviceTitle: event.target.value }));
              }}
              placeholder="e.g. Outlet & Breaker Check"
              required
            />
          </div>

          <Select
            label="Verified Professional"
            name="workerId"
            options={workerOptions}
            value={form.workerId}
            error={errors.workerId}
            onChange={(event) => {
              if (errors.workerId) {
                setErrors((prev) => ({ ...prev, workerId: undefined }));
              }
              setForm((prev) => ({ ...prev, workerId: event.target.value }));
            }}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Preferred Date"
              name="scheduledDate"
              type="date"
              value={form.scheduledDate}
              error={errors.scheduledDate}
              onChange={(event) => {
                if (errors.scheduledDate) {
                  setErrors((prev) => ({ ...prev, scheduledDate: undefined }));
                }
                setForm((prev) => ({
                  ...prev,
                  scheduledDate: event.target.value,
                }));
              }}
              required
            />
            <Select
              label="Arrival Window"
              name="timeSlot"
              options={TIME_SLOTS}
              value={form.timeSlot}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, timeSlot: event.target.value }))
              }
              required
            />
          </div>

          {addresses.length > 0 && (
            <Select
              label="Saved Address (Optional)"
              options={[
                { value: '', label: 'Enter a custom address below' },
                ...addresses.map((a) => ({
                  value: a._id,
                  label: `${a.label} — ${a.street}, ${a.area}`,
                })),
              ]}
              value={form.addressId}
              onChange={(event) => {
                const addrId = event.target.value;
                const matched = addresses.find((a) => a._id === addrId);
                setForm((prev) => ({
                  ...prev,
                  addressId: addrId,
                  serviceAddress: matched
                    ? `${matched.street}, ${matched.area}`
                    : prev.serviceAddress,
                }));
              }}
            />
          )}

          <Input
            label="Service Address"
            name="serviceAddress"
            value={form.serviceAddress}
            error={errors.serviceAddress}
            onChange={(event) => {
              if (errors.serviceAddress) {
                setErrors((prev) => ({ ...prev, serviceAddress: undefined }));
              }
              setForm((prev) => ({
                ...prev,
                serviceAddress: event.target.value,
              }));
            }}
            placeholder="Street address, apartment or unit"
            required
          />

          <Select
            label="Payment Method (Recorded Metadata)"
            options={PAYMENT_OPTIONS}
            value={form.paymentMethod}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, paymentMethod: event.target.value }))
            }
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="booking-notes"
              className="text-sm font-medium text-ink"
            >
              Job Details (Optional)
            </label>
            <textarea
              id="booking-notes"
              name="description"
              rows={3}
              value={form.description}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, description: event.target.value }))
              }
              placeholder="Briefly describe the issue or access instructions..."
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-error/25 bg-error-light p-3 text-xs text-error"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button variant="outline" onClick={closeBookingModal}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Submit Booking Request
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
