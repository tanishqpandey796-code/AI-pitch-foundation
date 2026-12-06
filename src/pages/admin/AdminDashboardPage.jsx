import { PlaceholderPage } from '@/components/common';

export default function AdminDashboardPage() {
  return (
    <PlaceholderPage
      title="Admin Dashboard"
      description="Platform-wide operational overview across customers, verified workers, and bookings."
      areaLabel="Admin Console"
      badgeVariant="neutral"
      routePath="/admin/dashboard"
      plannedSections={[
        { title: 'Platform KPIs', detail: 'Active bookings, verified professionals, and registered customers.' },
        { title: 'Verification Queue', detail: 'Workers awaiting credential and background approval.' },
        { title: 'Operational Alerts', detail: 'Disputes, cancellations, and service SLA flags.' },
      ]}
    />
  );
}
