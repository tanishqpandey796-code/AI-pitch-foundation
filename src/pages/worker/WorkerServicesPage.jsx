import { useMemo, useState } from 'react';
import { Briefcase, Plus } from 'lucide-react';
import { Badge, Button, Modal, PageHeader } from '@/components/common';
import {
  EmptyState,
  ServiceFormModal,
  WorkerServiceCard,
} from '@/components/worker';
import { WORKER_SERVICE_CATEGORIES } from '@/data/workerServices';
import { useWorker } from '@/context/WorkerContext';
import { useDisclosure } from '@/hooks/useDisclosure';
import { cn } from '@/utils/cn';

/**
 * Worker My Services page (/worker/services):
 * Manage service categories, pricing types, availability, add/edit/remove locally.
 */
export default function WorkerServicesPage() {
  const {
    services,
    addService,
    updateService,
    removeService,
    toggleServiceAvailability,
  } = useWorker();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const formModal = useDisclosure(false);
  const [editingService, setEditingService] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filterTabs = useMemo(() => {
    const used = Array.from(new Set(services.map((s) => s.category)));
    const ordered = WORKER_SERVICE_CATEGORIES.filter((c) => used.includes(c));
    return ['All', ...ordered];
  }, [services]);

  const filteredServices = useMemo(() => {
    if (categoryFilter === 'All') return services;
    return services.filter((s) => s.category === categoryFilter);
  }, [services, categoryFilter]);

  const handleOpenCreate = () => {
    setEditingService(null);
    formModal.open();
  };

  const handleOpenEdit = (service) => {
    setEditingService(service);
    formModal.open();
  };

  const handleSaveService = (formData) => {
    if (editingService) {
      updateService(editingService.id, formData);
    } else {
      addService(formData);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    removeService(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Services"
        description="Manage the services you offer directly to local customers, including fixed or starting rates."
        badge={<Badge variant="primary">{services.length} Services</Badge>}
        actions={
          <Button
            variant="primary"
            leftIcon={Plus}
            onClick={handleOpenCreate}
          >
            Add Service
          </Button>
        }
      />

      {services.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filterTabs.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors',
                categoryFilter === cat
                  ? 'border-primary bg-primary text-white shadow-sm'
                  : 'border-border bg-surface text-ink-secondary hover:bg-background hover:text-ink'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filteredServices.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No services listed"
          description="Add a service offering with your pricing type and availability so customers can book you directly."
          actionLabel="Add First Service"
          onAction={handleOpenCreate}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => (
            <WorkerServiceCard
              key={service.id}
              service={service}
              onEdit={handleOpenEdit}
              onRemove={setDeleteTarget}
              onToggleAvailability={toggleServiceAvailability}
            />
          ))}
        </div>
      )}

      <ServiceFormModal
        isOpen={formModal.isOpen}
        onClose={formModal.close}
        onSave={handleSaveService}
        initialService={editingService}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Service"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.title}" from your local service list?`
            : ''
        }
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Remove Service
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary">
          This updates local mock state only and does not affect past bookings.
        </p>
      </Modal>
    </div>
  );
}
