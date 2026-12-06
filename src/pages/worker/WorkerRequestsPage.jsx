import { PlaceholderPage } from '@/components/common';

export default function WorkerRequestsPage() {
  return (
    <PlaceholderPage
      title="Job Requests"
      description="Review incoming direct booking requests from customers and accept or decline."
      areaLabel="Worker Area"
      badgeVariant="secondary"
      routePath="/worker/requests"
      plannedSections={[
        { title: 'Incoming Queue', detail: 'Service type, location summary, and requested slot.' },
        { title: 'Request Details', detail: 'Customer job notes and scope before acceptance.' },
        { title: 'Response Actions', detail: 'Accept or decline with clear scheduling feedback.' },
      ]}
    />
  );
}
