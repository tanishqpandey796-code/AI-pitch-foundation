import { PlaceholderPage } from '@/components/common';

export default function AdminCategoriesPage() {
  return (
    <PlaceholderPage
      title="Service Categories"
      description="Create, organize, and maintain local service categories offered on the platform."
      areaLabel="Admin Console"
      badgeVariant="neutral"
      routePath="/admin/categories"
      plannedSections={[
        { title: 'Category Hierarchy', detail: 'Top-level trades and specialized sub-services.' },
        { title: 'Visibility Controls', detail: 'Activate or archive categories across service regions.' },
        { title: 'Standard Metadata', detail: 'Default descriptions, icons, and verification rules.' },
      ]}
    />
  );
}
