import { useMemo, useState } from 'react';
import { Layers, Plus, Edit3 } from 'lucide-react';
import { Badge, Button, PageHeader, Select } from '@/components/common';
import {
  CategoryFormModal,
  ConfirmationModal,
  DataTable,
  EmptyState,
  SearchInput,
  StatusBadge,
  TableFilters,
} from '@/components/admin';
import { CATEGORY_ICONS } from '@/data/admin/categories';
import { ADMIN_DEMO_NOTICE } from '@/data/admin/dashboardStats';
import { useAdmin } from '@/context/AdminContext';
import { useDisclosure } from '@/hooks/useDisclosure';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

/**
 * Admin Service Category Management (/admin/categories).
 */
export default function AdminCategoriesPage() {
  const {
    categories,
    addCategory,
    updateCategory,
    toggleCategoryStatus,
  } = useAdmin();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const formModal = useDisclosure(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return categories.filter((cat) => {
      if (statusFilter && cat.status !== statusFilter) return false;
      if (!query) return true;
      return [cat.id, cat.name, cat.description]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [categories, searchQuery, statusFilter]);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    formModal.open();
  };

  const handleOpenEdit = (category) => {
    setEditingCategory(category);
    formModal.open();
  };

  const handleSave = (data) => {
    if (editingCategory) {
      updateCategory(editingCategory.id, data);
    } else {
      addCategory(data);
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('');
  };

  const columns = [
    {
      key: 'name',
      label: 'Category',
      render: (row) => {
        const Icon = CATEGORY_ICONS[row.iconKey] || CATEGORY_ICONS.Wrench;
        return (
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-ink">{row.name}</p>
              <p className="text-xs text-ink-secondary">{row.id}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'imageUrl',
      label: 'Preview',
      render: (row) => (
        <img
          src={row.imageUrl}
          alt={row.name}
          className="h-10 w-20 rounded-md border border-border object-cover"
        />
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <p className="max-w-xs line-clamp-2 text-xs text-ink-secondary">
          {row.description}
        </p>
      ),
    },
    {
      key: 'workersCount',
      label: 'Registered Workers',
      render: (row) => (
        <span className="font-semibold text-ink">{row.workersCount}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            leftIcon={Edit3}
            onClick={() => handleOpenEdit(row)}
          >
            Edit
          </Button>
          {row.status === 'Active' ? (
            <Button
              size="sm"
              variant="ghost"
              className="text-error hover:bg-error-light hover:text-error"
              onClick={() => setDeactivateTarget(row)}
            >
              Deactivate
            </Button>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              className="text-success hover:bg-success-light hover:text-success"
              onClick={() => toggleCategoryStatus(row.id, 'Active')}
            >
              Activate
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Categories"
        description={ADMIN_DEMO_NOTICE}
        badge={<Badge variant="primary">{categories.length} Categories</Badge>}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={handleOpenCreate}>
            Add Category
          </Button>
        }
      />

      <TableFilters
        hasActiveFilters={Boolean(searchQuery || statusFilter)}
        onReset={handleReset}
      >
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search category name or description..."
          ariaLabel="Search categories"
          className="sm:col-span-2"
        />
        <Select
          ariaLabel="Filter by category status"
          options={STATUS_OPTIONS}
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={filteredCategories}
        emptyState={
          <EmptyState
            icon={Layers}
            title="No matching service categories"
            description="Adjust your search or status filter, or add a new category."
            actionLabel="Reset Filters"
            onAction={handleReset}
          />
        }
      />

      <CategoryFormModal
        isOpen={formModal.isOpen}
        onClose={formModal.close}
        onSave={handleSave}
        initialCategory={editingCategory}
        existingCategories={categories}
      />

      <ConfirmationModal
        isOpen={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        title="Deactivate Service Category"
        description={
          deactivateTarget
            ? `${deactivateTarget.name} (${deactivateTarget.id})`
            : ''
        }
        message="Deactivating hides this category from new listings while preserving historical worker and booking records (preferred over permanent deletion)."
        confirmLabel="Deactivate Category"
        confirmVariant="danger"
        onConfirm={() => toggleCategoryStatus(deactivateTarget.id, 'Inactive')}
      />
    </div>
  );
}
