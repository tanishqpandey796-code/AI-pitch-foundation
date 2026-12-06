import { PlaceholderPage } from '@/components/common';

export default function AdminBookingsPage() {
  return (
    <PlaceholderPage
      title="Bookings Oversight"
      description="Monitor all direct bookings across statuses from request to completion."
      areaLabel="Admin Console"
      badgeVariant="neutral"
      routePath="/admin/bookings"
      plannedSections={[
        { title: 'All Bookings Table', detail: 'Filter by status, category, date range, and region.' },
        { title: 'Status Timeline', detail: 'Inspect booking lifecycle events and timestamps.' },
        { title: 'Issue Resolution', detail: 'Handle escalations between customers and professionals.' },
      ]}
    />
  );
}
