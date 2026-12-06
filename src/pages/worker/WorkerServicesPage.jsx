import { PlaceholderPage } from '@/components/common';

export default function WorkerServicesPage() {
  return (
    <PlaceholderPage
      title="My Services"
      description="Configure the service offerings, rates, and availability you provide directly."
      areaLabel="Worker Area"
      badgeVariant="secondary"
      routePath="/worker/services"
      plannedSections={[
        { title: 'Offered Services', detail: 'Enable or customize services within approved categories.' },
        { title: 'Pricing & Duration', detail: 'Set transparent base rates and estimated job times.' },
        { title: 'Service Coverage', detail: 'Define operating neighborhoods and working hours.' },
      ]}
    />
  );
}
