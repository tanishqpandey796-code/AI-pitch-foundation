import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/common';
import { WORKER_SERVICE_CATEGORIES } from '@/data/workerServices';

const PRICING_TYPE_OPTIONS = [
  { value: 'starting', label: 'Starting Price (estimate)' },
  { value: 'fixed', label: 'Fixed Price' },
];

/**
 * Add / Edit modal form for Worker Services with inline validation.
 */
export default function ServiceFormModal({
  isOpen,
  onClose,
  onSave,
  initialService = null,
}) {
  const isEditing = Boolean(initialService);

  const [form, setForm] = useState({
    title: '',
    category: WORKER_SERVICE_CATEGORIES[0],
    description: '',
    price: '',
    pricingType: 'starting',
    duration: '60 mins',
    available: true,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (initialService) {
      setForm({
        title: initialService.title,
        category: initialService.category,
        description: initialService.description,
        price: String(initialService.price),
        pricingType: initialService.pricingType,
        duration: initialService.duration,
        available: initialService.available,
      });
    } else {
      setForm({
        title: '',
        category: WORKER_SERVICE_CATEGORIES[0],
        description: '',
        price: '',
        pricingType: 'starting',
        duration: '60 mins',
        available: true,
      });
    }
  }, [isOpen, initialService]);

  const categoryOptions = WORKER_SERVICE_CATEGORIES.map((c) => ({
    value: c,
    label: c,
  }));

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Service title is required.';
    if (!form.description.trim()) {
      nextErrors.description = 'Description is required.';
    }
    const numPrice = Number(form.price);
    if (!form.price || Number.isNaN(numPrice) || numPrice <= 0) {
      nextErrors.price = 'Enter a valid positive price.';
    }
    if (!form.duration.trim()) nextErrors.duration = 'Duration is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    onSave?.({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      duration: form.duration.trim(),
      price: Number(form.price),
    });
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Service Offering' : 'Add New Service'}
      description="Changes update your local service catalog immediately (demo state)."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Service Title"
          placeholder="e.g. Smart Thermostat Wiring"
          value={form.title}
          error={errors.title}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, title: event.target.value }))
          }
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Category"
            options={categoryOptions}
            value={form.category}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, category: event.target.value }))
            }
          />
          <Select
            label="Pricing Type"
            options={PRICING_TYPE_OPTIONS}
            value={form.pricingType}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, pricingType: event.target.value }))
            }
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Price ($)"
            type="number"
            min="1"
            step="1"
            placeholder="45"
            value={form.price}
            error={errors.price}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, price: event.target.value }))
            }
            required
          />
          <Input
            label="Estimated Duration"
            placeholder="e.g. 60–90 mins"
            value={form.duration}
            error={errors.duration}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, duration: event.target.value }))
            }
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="service-description"
            className="text-sm font-medium text-ink"
          >
            Service Description
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id="service-description"
            rows={3}
            value={form.description}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, description: event.target.value }))
            }
            placeholder="Describe what is included in this service..."
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          {errors.description && (
            <p className="text-xs text-error">{errors.description}</p>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={form.available}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, available: event.target.checked }))
            }
            className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
          />
          <span>Available for customer booking</span>
        </label>

        <div className="flex justify-end gap-2.5 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {isEditing ? 'Save Changes' : 'Add Service'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
