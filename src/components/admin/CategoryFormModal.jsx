import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/common';
import { CATEGORY_ICON_OPTIONS, CATEGORY_ICONS } from '@/data/admin/categories';

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

/**
 * Add / Edit Service Category modal with live icon preview and validation.
 */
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
    iconKey: 'Wrench',
    description: '',
    status: 'Active',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (initialCategory) {
      setForm({
        name: initialCategory.name,
        iconKey: initialCategory.iconKey || 'Wrench',
        description: initialCategory.description,
        status: initialCategory.status,
      });
    } else {
      setForm({
        name: '',
        iconKey: 'Wrench',
        description: '',
        status: 'Active',
      });
    }
  }, [isOpen, initialCategory]);

  const PreviewIcon = CATEGORY_ICONS[form.iconKey] || CATEGORY_ICONS.Wrench;

  const validate = () => {
    const next = {};
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      next.name = 'Category name is required.';
    } else {
      const duplicate = existingCategories.some(
        (cat) =>
          cat.name.toLowerCase() === trimmedName.toLowerCase() &&
          cat.id !== initialCategory?.id
      );
      if (duplicate) {
        next.name = 'A category with this name already exists.';
      }
    }
    if (!form.description.trim()) {
      next.description = 'Description is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    onSave?.(form);
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Service Category' : 'Add Service Category'}
      description="Configure category metadata in local mock state."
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
          placeholder="e.g. Pest Control"
          value={form.name}
          error={errors.name}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, name: event.target.value }))
          }
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Category Icon"
            options={CATEGORY_ICON_OPTIONS}
            value={form.iconKey}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, iconKey: event.target.value }))
            }
          />
          <Select
            label="Category Status"
            options={STATUS_OPTIONS}
            value={form.status}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, status: event.target.value }))
            }
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="category-desc"
            className="text-sm font-medium text-ink"
          >
            Description
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id="category-desc"
            rows={3}
            value={form.description}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, description: event.target.value }))
            }
            placeholder="Describe the services included in this category..."
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          {errors.description && (
            <p className="text-xs text-error">{errors.description}</p>
          )}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {isEditing ? 'Save Category' : 'Create Category'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
