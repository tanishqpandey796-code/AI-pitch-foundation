import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/common';

const PRICING_TYPE_OPTIONS = [
  { value: 'starting', label: 'Starting Price (estimate)' },
  { value: 'fixed', label: 'Fixed Price' },
];

export default function ServiceFormModal({
  isOpen,
  onClose,
  onSave,
  categories = [],
  initialService = null,
}) {
  const isEditing = Boolean(initialService);
  const firstCategory = categories[0]?.name || 'General';

  const [form, setForm] = useState({
    title: '',
    category: firstCategory,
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
        category: firstCategory,
        description: '',
        price: '',
        pricingType: 'starting',
        duration: '60 mins',
        available: true,
      });
    }
  }, [isOpen, initialService, firstCategory]);

  const categoryOptions = categories.map((c) => ({
    value: c.name || c,
    label: c.name || c,
  }));

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Service title is required.';
    if (!form.description.trim()) nextErrors.description = 'Description is required.';
    const numPrice = Number(form.price);
    if (!form.price || Number.isNaN(numPrice) || numPrice <= 0) {
      nextErrors.price = 'Enter a valid positive price.';
    }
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
      price: Number(form.price),
    });
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Service Offering' : 'Add Service Offering'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          error={errors.title}
        />
        <Select
          label="Category"
          options={categoryOptions}
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
        />
        <Select
          label="Pricing Type"
          options={PRICING_TYPE_OPTIONS}
          value={form.pricingType}
          onChange={(e) => setForm((f) => ({ ...f, pricingType: e.target.value }))}
        />
        <Input
          label="Price"
          type="number"
          value={form.price}
          onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
          error={errors.price}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Modal>
  );
}
