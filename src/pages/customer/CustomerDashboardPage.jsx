import { PlaceholderPage } from '@/components/common';

export default function CustomerDashboardPage() {
  return (
    <PlaceholderPage
      title="Customer Dashboard"
      description="Overview of active service bookings, upcoming visits, and recommended local professionals."
      areaLabel="Customer Area"
      badgeVariant="primary"
      routePath="/customer/dashboard"
      plannedSections={[
        { title: 'Upcoming Bookings', detail: 'Summary of confirmed and pending appointments.' },
        { title: 'Recent Activity', detail: 'Latest status updates from booked professionals.' },
        { title: 'Quick Service Search', detail: 'Fast entry point to local service categories.' },
      ]}
    />
  );
}
