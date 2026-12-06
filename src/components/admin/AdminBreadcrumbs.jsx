import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const ROUTE_LABELS = {
  dashboard: 'Dashboard',
  customers: 'Customers',
  workers: 'Workers',
  bookings: 'Bookings',
  categories: 'Categories',
  reports: 'Reports & Complaints',
};

/**
 * Dynamic breadcrumb trail for the Admin Console.
 */
export default function AdminBreadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);
  const currentSection = segments[1] || 'dashboard';
  const currentLabel = ROUTE_LABELS[currentSection] || currentSection;

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs">
      <Link
        to="/admin/dashboard"
        className="font-medium text-ink-secondary transition-colors hover:text-primary"
      >
        Admin Console
      </Link>
      <ChevronRight className="h-3.5 w-3.5 text-ink-secondary/70" aria-hidden="true" />
      <span className="font-semibold text-ink">{currentLabel}</span>
    </nav>
  );
}
