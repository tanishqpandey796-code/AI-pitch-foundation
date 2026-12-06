import { PlaceholderPage } from '@/components/common';

export default function AdminCustomersPage() {
  return (
    <PlaceholderPage
      title="Customer Management"
      description="View and manage registered customer accounts and booking activity."
      areaLabel="Admin Console"
      badgeVariant="neutral"
      routePath="/admin/customers"
      plannedSections={[
        { title: 'Customer Directory', detail: 'Searchable list with account status and join date.' },
        { title: 'Booking Summary', detail: 'Total bookings and active service requests per customer.' },
        { title: 'Account Actions', detail: 'Support actions and account status controls.' },
      ]}
    />
  );
}
