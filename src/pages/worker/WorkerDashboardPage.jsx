import { PlaceholderPage } from '@/components/common';

export default function WorkerDashboardPage() {
  return (
    <PlaceholderPage
      title="Worker Dashboard"
      description="Monitor incoming job requests, today's schedule, and completion performance."
      areaLabel="Worker Area"
      badgeVariant="secondary"
      routePath="/worker/dashboard"
      plannedSections={[
        { title: 'Pending Requests', detail: 'Direct customer booking requests awaiting response.' },
        { title: "Today's Schedule", detail: 'Confirmed visits ordered by arrival window.' },
        { title: 'Performance Metrics', detail: 'Completion rate, response time, and customer rating.' },
      ]}
    />
  );
}
