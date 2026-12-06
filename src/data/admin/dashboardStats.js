export const ADMIN_DEMO_NOTICE =
  'Demonstration data only — all metrics, profiles, documents, and bookings are local mock records.';

export const BOOKING_TRENDS_DATA = [
  { label: 'Jul', total: 64, completed: 52 },
  { label: 'Aug', total: 78, completed: 65 },
  { label: 'Sep', total: 92, completed: 79 },
  { label: 'Oct', total: 108, completed: 91 },
  { label: 'Nov', total: 124, completed: 106 },
  { label: 'Dec', total: 138, completed: 112 },
];

export const CUSTOMER_GROWTH_DATA = [
  { label: 'Jul', count: 42 },
  { label: 'Aug', count: 58 },
  { label: 'Sep', count: 71 },
  { label: 'Oct', count: 89 },
  { label: 'Nov', count: 114 },
  { label: 'Dec', count: 136 },
];

export const WORKER_REGISTRATION_DATA = [
  { label: 'Jul', count: 9 },
  { label: 'Aug', count: 14 },
  { label: 'Sep', count: 18 },
  { label: 'Oct', count: 22 },
  { label: 'Nov', count: 29 },
  { label: 'Dec', count: 34 },
];

export const INITIAL_ADMIN_NOTIFICATIONS = [
  {
    id: 'an-1',
    title: '3 Workers Awaiting Verification',
    message: 'New trade credentials submitted for Electrician and AC Repair.',
    time: '15 mins ago',
    unread: true,
    to: '/admin/workers',
  },
  {
    id: 'an-2',
    title: '2 Open Reports Need Review',
    message: 'Report RPT-9041 flagged a scheduling delay on BK-2041 (Demo).',
    time: '1 hour ago',
    unread: true,
    to: '/admin/reports',
  },
  {
    id: 'an-3',
    title: '12 Active Service Categories',
    message: 'All baseline service categories are configured in local state.',
    time: 'Today',
    unread: false,
    to: '/admin/categories',
  },
];
