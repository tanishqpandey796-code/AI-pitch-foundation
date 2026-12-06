import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/common';
import { CATEGORY_ICON_OPTIONS, getCategoryIcon } from '@/utils/categoryIcons';

const STATUS_OPTIONS = [
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
];

export default function CategoryFormModal({
  isOpen,
  onClose,
  onSave,
  initialCategory = null,
  existingCategories = [],
}) {
  const isEditing = Boolean(initialCategory);

  const [form, setForm] = useState({
    name: '',
    iconKey: 'wrench',
    description: '',
    startingPrice: '500',
    popularTagsText: '',
    isActive: true,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setSubmitting(false);
    if (initialCategory) {
      setForm({
        name: initialCategory.name || '',
        iconKey: initialCategory.iconKey || 'wrench',
        description: initialCategory.description || '',
        startingPrice: String(initialCategory.startingPrice ?? 500),
        popularTagsText: Array.isArray(initialCategory.popularTags)
          ? initialCategory.popularTags.join(', ')
          : '',
        isActive: initialCategory.isActive !== false,
      });
    } else {
      setForm({
        name: '',
        iconKey: 'wrench',
        description: '',
        startingPrice: '500',
        popularTagsText: '',
        isActive: true,
      });
    }
  }, [isOpen, initialCategory]);

  const PreviewIcon = getCategoryIcon(form.iconKey);

  const validate = () => {
    const next = {};
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      next.name = 'Category name is required.';
    } else {
      const duplicate = existingCategories.some(
        (cat) =>
          cat.name.toLowerCase() === trimmedName.toLowerCase() &&
          cat._id !== initialCategory?._id
      );
      if (duplicate) {
        next.name = 'A category with this name already exists.';
      }
    }
    if (!form.description.trim()) {
      next.description = 'Description is required.';
    }
    const priceNum = Number(form.startingPrice);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      next.startingPrice = 'Starting price must be 0 or greater.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const popularTags = form.popularTagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await onSave?.({
        name: form.name.trim(),
        iconKey: form.iconKey,
        description: form.description.trim(),
        startingPrice: Number(form.startingPrice) || 0,
        popularTags,
        isActive: Boolean(form.isActive),
      });
      onClose?.();
    } catch (err) {
      setErrors((e) => ({
        ...e,
        submit: err?.message || 'Failed to save category.',
      }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Service Category' : 'Add Service Category'}
      description="Create or update a platform service category."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
            <PreviewIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {form.name.trim() || 'Category Preview'}
            </p>
            <p className="truncate text-xs text-ink-secondary">
              {form.description.trim() || 'Category description preview'}
            </p>
          </div>
        </div>

        <Input
          label="Category Name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          error={errors.name}
          placeholder="e.g., Electrical & Wiring"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            label="Icon"
            options={CATEGORY_ICON_OPTIONS}
            value={form.iconKey}
            onChange={(e) => setForm((f) => ({ ...f, iconKey: e.target.value }))}
          />
          <Select
            label="Visibility Status"
            options={STATUS_OPTIONS}
            value={String(form.isActive)}
            onChange={(e) =>
              setForm((f) => ({ ...f, isActive: e.target.value === 'true' }))
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Starting Price (Rs.)"
            type="number"
            min="0"
            value={form.startingPrice}
            onChange={(e) =>
              setForm((f) => ({ ...f, startingPrice: e.target.value }))
            }
            error={errors.startingPrice}
          />
          <Input
            label="Popular Tags (comma-separated)"
            value={form.popularTagsText}
            onChange={(e) =>
              setForm((f) => ({ ...f, popularTagsText: e.target.value }))
            }
            placeholder="Repair, Installation, Inspection"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-ink">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Describe what services fall under this category..."
            className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
          {errors.description && (
            <p className="text-xs text-error">{errors.description}</p>
          )}
        </div>

        {errors.submit && <p className="text-xs text-error">{errors.submit}</p>}

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Save Category' : 'Create Category'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
