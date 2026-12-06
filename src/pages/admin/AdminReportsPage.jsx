import { PlaceholderPage } from '@/components/common';

export default function AdminReportsPage() {
  return (
    <PlaceholderPage
      title="Platform Reports"
      description="Analyze booking volume, category demand, and professional fulfillment trends."
      areaLabel="Admin Console"
      badgeVariant="neutral"
      routePath="/admin/reports"
      plannedSections={[
        { title: 'Booking Trends', detail: 'Weekly and monthly completed vs. cancelled bookings.' },
        { title: 'Category Demand', detail: 'Most requested local services by region.' },
        { title: 'Exportable Summaries', detail: 'Structured operational metrics for reporting.' },
      ]}
    />
  );
}
