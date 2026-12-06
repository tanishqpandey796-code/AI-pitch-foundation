import { PlaceholderPage } from '@/components/common';

export default function CustomerProfilePage() {
  return (
    <PlaceholderPage
      title="Customer Profile"
      description="Manage your contact details, service addresses, and notification preferences."
      areaLabel="Customer Area"
      badgeVariant="primary"
      routePath="/customer/profile"
      plannedSections={[
        { title: 'Personal Details', detail: 'Full name, phone number, and primary email.' },
        { title: 'Saved Addresses', detail: 'Manage service locations for faster booking.' },
        { title: 'Preferences', detail: 'Communication and booking update settings.' },
      ]}
    />
  );
}
