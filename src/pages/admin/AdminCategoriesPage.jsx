import { useMemo, useState } from 'react';
import { Layers, Plus, Edit3 } from 'lucide-react';
import { Badge, Button, LoadingSpinner, PageHeader, Select } from '@/components/common';
import {
  CategoryFormModal,
  ConfirmationModal,
  DataTable,
  EmptyState,
  SearchInput,
  StatusBadge,
  TableFilters,
} from '@/components/admin';
import { useAdmin } from '@/context/AdminContext';
import { useDisclosure } from '@/hooks/useDisclosure';
import { getCategoryIcon } from '@/utils/categoryIcons';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export default function AdminCategoriesPage() {
  const {
    categories,
    bookings,
    loading,
    addCategory,
    editCategory,
    toggleCategoryStatus,
  } = useAdmin();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const formModal = useDisclosure(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);

  const bookingsByCategory = useMemo(() => {
    const counts = new Map();
    bookings.forEach((b) => {
      const id = b.category?._id || b.category;
      if (!id) return;
      counts.set(id, (counts.get(id) || 0) + 1);
    });
    return counts;
  }, [bookings]);

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return categories.filter((cat) => {
      if (statusFilter === 'active' && cat.isActive === false) return false;
      if (statusFilter === 'inactive' && cat.isActive !== false) return false;
      if (!query) return true;
      return [cat.name, cat.description, ...(cat.popularTags || [])]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(query));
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

  const handleSaveCategory = async (payload) => {
    if (editingCategory) {
      await editCategory(editingCategory._id, payload);
    } else {
      await addCategory(payload);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Category',
      render: (row) => {
        const Icon = getCategoryIcon(row.iconKey);
        return (
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold text-ink">{row.name}</p>
              <p className="line-clamp-1 text-xs text-ink-secondary">
                {row.description}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'startingPrice',
      label: 'Base Rate',
      render: (row) => (
        <span className="font-semibold text-ink">
          Rs. {Number(row.startingPrice ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'bookingsCount',
      label: 'Bookings',
      render: (row) => (
        <span className="text-xs font-semibold text-ink">
          {bookingsByCategory.get(row._id) || 0}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => <StatusBadge status={row.isActive !== false} />,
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
          <Button
            size="sm"
            variant={row.isActive !== false ? 'ghost' : 'secondary'}
            className={
              row.isActive !== false ? 'text-error hover:bg-error-light' : ''
            }
            onClick={() => setStatusTarget(row)}
          >
            {row.isActive !== false ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  if (loading && categories.length === 0) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading service categories..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Categories"
        description="Create, edit, and control active service categories published across the platform."
        badge={<Badge variant="primary">{categories.length} Categories</Badge>}
        actions={
          <Button leftIcon={Plus} onClick={handleOpenCreate}>
            Add Category
          </Button>
        }
      />

      <TableFilters>
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search category name, description, tags..."
          className="flex-1"
        />
        <Select
          options={STATUS_OPTIONS}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-48"
        />
      </TableFilters>

      <DataTable
        columns={columns}
        data={filteredCategories}
        keyExtractor={(row) => row._id}
        emptyState={
          <EmptyState
            icon={Layers}
            title="No service categories found"
            description="Create a service category or adjust your filter."
            action={
              <Button leftIcon={Plus} onClick={handleOpenCreate}>
                Add Category
              </Button>
            }
          />
        }
      />

      <CategoryFormModal
        isOpen={formModal.isOpen}
        onClose={formModal.close}
        onSave={handleSaveCategory}
        initialCategory={editingCategory}
        existingCategories={categories}
      />

      <ConfirmationModal
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        title={
          statusTarget?.isActive !== false
            ? 'Deactivate Category'
            : 'Activate Category'
        }
        message={
          statusTarget
            ? `Are you sure you want to ${
                statusTarget.isActive !== false ? 'deactivate' : 'activate'
              } "${statusTarget.name}"?`
            : ''
        }
        confirmLabel={
          statusTarget?.isActive !== false ? 'Deactivate' : 'Activate'
        }
        confirmVariant={
          statusTarget?.isActive !== false ? 'danger' : 'primary'
        }
        onConfirm={() => toggleCategoryStatus(statusTarget._id)}
      />
    </div>
  );
}
