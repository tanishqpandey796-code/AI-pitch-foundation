import { PlaceholderPage } from '@/components/common';

export default function CustomerServicesPage() {
  return (
    <PlaceholderPage
      title="Browse Services"
      description="Explore verified local service categories and transparent direct pricing."
      areaLabel="Customer Area"
      badgeVariant="primary"
      routePath="/customer/services"
      plannedSections={[
        { title: 'Category Filters', detail: 'Filter by home repair, electrical, plumbing, cleaning, and more.' },
        { title: 'Service Catalog', detail: 'Structured service cards with estimated durations.' },
        { title: 'Direct Booking Trigger', detail: 'Select a service to match with verified workers.' },
      ]}
    />
  );
}
