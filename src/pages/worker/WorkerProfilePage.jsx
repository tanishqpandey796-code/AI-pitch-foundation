import { PlaceholderPage } from '@/components/common';

export default function WorkerProfilePage() {
  return (
    <PlaceholderPage
      title="Worker Profile"
      description="Maintain your professional bio, credentials, verification status, and contact info."
      areaLabel="Worker Area"
      badgeVariant="secondary"
      routePath="/worker/profile"
      plannedSections={[
        { title: 'Professional Bio', detail: 'Experience summary and core trade specialties.' },
        { title: 'Verification Status', detail: 'Identity and skill verification badge details.' },
        { title: 'Availability Settings', detail: 'Weekly schedule and pause-bookings toggle.' },
      ]}
    />
  );
}
