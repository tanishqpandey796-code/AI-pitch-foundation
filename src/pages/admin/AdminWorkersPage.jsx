import { PlaceholderPage } from '@/components/common';

export default function AdminWorkersPage() {
  return (
    <PlaceholderPage
      title="Worker Management"
      description="Review professional applications, verification status, and active worker profiles."
      areaLabel="Admin Console"
      badgeVariant="neutral"
      routePath="/admin/workers"
      plannedSections={[
        { title: 'Verification Pipeline', detail: 'Inspect submitted documents and approve professionals.' },
        { title: 'Active Professionals', detail: 'Filter by trade category, rating, and availability.' },
        { title: 'Compliance Status', detail: 'Manage suspension or re-verification requirements.' },
      ]}
    />
  );
}
