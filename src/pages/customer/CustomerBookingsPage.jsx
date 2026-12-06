import { PlaceholderPage } from '@/components/common';

export default function CustomerBookingsPage() {
  return (
    <PlaceholderPage
      title="My Bookings"
      description="Track your scheduled, active, and completed direct service bookings."
      areaLabel="Customer Area"
      badgeVariant="primary"
      routePath="/customer/bookings"
      plannedSections={[
        { title: 'Active & Upcoming', detail: 'Monitor assigned professional and scheduled arrival window.' },
        { title: 'Booking History', detail: 'View completed jobs and service summaries.' },
        { title: 'Reschedule or Cancel', detail: 'Manage booking timing before job start.' },
      ]}
    />
  );
}
