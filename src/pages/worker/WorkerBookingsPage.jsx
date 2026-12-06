import { PlaceholderPage } from '@/components/common';

export default function WorkerBookingsPage() {
  return (
    <PlaceholderPage
      title="Worker Bookings"
      description="Manage confirmed customer appointments, job progress, and completed work."
      areaLabel="Worker Area"
      badgeVariant="secondary"
      routePath="/worker/bookings"
      plannedSections={[
        { title: 'Confirmed Jobs', detail: 'Upcoming scheduled visits with customer instructions.' },
        { title: 'In-Progress Status', detail: 'Update job status from en route to completed.' },
        { title: 'Completed Log', detail: 'Archive of fulfilled service bookings.' },
      ]}
    />
  );
}
