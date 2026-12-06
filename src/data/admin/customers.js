function buildCustomerAvatar(initials, bgHex, textHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
    <rect width="80" height="80" rx="14" fill="${bgHex}"/>
    <text x="40" y="47" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="700" fill="${textHex}">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_ADMIN_CUSTOMERS = [
  {
    id: 'CUST-101',
    name: 'Jordan Taylor',
    email: 'jordan.t***@example.com',
    mobile: '+1 (555) •••-1930',
    location: 'Downtown & Midtown',
    registrationDate: '2026-08-14',
    totalBookings: 6,
    accountStatus: 'Active',
    photo: buildCustomerAvatar('JT', '#EBF1F8', '#173B68'),
    bookingHistory: [
      { id: 'BK-5012', service: 'Electrical Panel Check', date: '2026-12-08', status: 'Confirmed', amount: 75 },
      { id: 'BK-4988', service: 'Home Deep Cleaning', date: '2026-11-22', status: 'Completed', amount: 65 },
    ],
  },
  {
    id: 'CUST-102',
    name: 'Sarah Jenkins',
    email: 'sarah.j***@example.com',
    mobile: '+1 (555) •••-2019',
    location: 'Downtown & Midtown',
    registrationDate: '2026-09-02',
    totalBookings: 4,
    accountStatus: 'Active',
    photo: buildCustomerAvatar('SJ', '#E6F8F6', '#0D9488'),
    bookingHistory: [
      { id: 'BK-5011', service: 'Main Breaker Inspection', date: '2026-12-09', status: 'Pending', amount: 75 },
    ],
  },
  {
    id: 'CUST-103',
    name: 'Michael Torres',
    email: 'm.torres***@example.com',
    mobile: '+1 (555) •••-7741',
    location: 'Westside District',
    registrationDate: '2026-09-19',
    totalBookings: 5,
    accountStatus: 'Active',
    photo: buildCustomerAvatar('MT', '#EBF1F8', '#173B68'),
    bookingHistory: [
      { id: 'BK-5010', service: 'Smart Dimmer Install', date: '2026-12-10', status: 'Accepted', amount: 110 },
    ],
  },
  {
    id: 'CUST-104',
    name: 'Daniela Ortiz',
    email: 'd.ortiz***@example.com',
    mobile: '+1 (555) •••-9012',
    location: 'Downtown & Midtown',
    registrationDate: '2026-10-05',
    totalBookings: 8,
    accountStatus: 'Active',
    photo: buildCustomerAvatar('DO', '#E6F8F6', '#0D9488'),
    bookingHistory: [
      { id: 'BK-5008', service: 'EV Wall Charger Setup', date: '2026-12-07', status: 'In Progress', amount: 185 },
    ],
  },
  {
    id: 'CUST-105',
    name: 'Andrew Kim',
    email: 'andrew.k***@example.com',
    mobile: '+1 (555) •••-3345',
    location: 'Westside District',
    registrationDate: '2026-10-18',
    totalBookings: 3,
    accountStatus: 'Active',
    photo: buildCustomerAvatar('AK', '#EBF1F8', '#173B68'),
    bookingHistory: [
      { id: 'BK-5006', service: 'Ceiling Fan Mount', date: '2026-12-08', status: 'Confirmed', amount: 95 },
    ],
  },
  {
    id: 'CUST-106',
    name: 'Lydia Stone',
    email: 'lydia.s***@example.com',
    mobile: '+1 (555) •••-7003',
    location: 'Northgate Area',
    registrationDate: '2026-10-29',
    totalBookings: 2,
    accountStatus: 'Inactive',
    photo: buildCustomerAvatar('LS', '#FEE2E2', '#DC2626'),
    bookingHistory: [
      { id: 'BK-4972', service: 'Track Lighting Fix', date: '2026-11-26', status: 'Cancelled', amount: 80 },
    ],
  },
  {
    id: 'CUST-107',
    name: 'Nadia Patel',
    email: 'nadia.p***@example.com',
    mobile: '+1 (555) •••-6104',
    location: 'Oakwood & Eastside',
    registrationDate: '2026-11-04',
    totalBookings: 5,
    accountStatus: 'Active',
    photo: buildCustomerAvatar('NP', '#E6F8F6', '#0D9488'),
    bookingHistory: [
      { id: 'BK-5004', service: 'GFCI Outlet Upgrade', date: '2026-12-09', status: 'Confirmed', amount: 120 },
    ],
  },
  {
    id: 'CUST-108',
    name: 'Greg Foster',
    email: 'greg.f***@example.com',
    mobile: '+1 (555) •••-1190',
    location: 'Westside District',
    registrationDate: '2026-11-15',
    totalBookings: 4,
    accountStatus: 'Active',
    photo: buildCustomerAvatar('GF', '#EBF1F8', '#173B68'),
    bookingHistory: [
      { id: 'BK-4990', service: 'Oven Element Repair', date: '2026-11-29', status: 'Completed', amount: 90 },
    ],
  },
  {
    id: 'CUST-109',
    name: 'Claire Bennett',
    email: 'claire.b***@example.com',
    mobile: '+1 (555) •••-5388',
    location: 'Harborview',
    registrationDate: '2026-11-25',
    totalBookings: 2,
    accountStatus: 'Active',
    photo: buildCustomerAvatar('CB', '#E6F8F6', '#0D9488'),
    bookingHistory: [
      { id: 'BK-5002', service: 'Thermostat Diagnostics', date: '2026-12-11', status: 'Pending', amount: 65 },
    ],
  },
  {
    id: 'CUST-110',
    name: 'Trevor Reed',
    email: 'trevor.r***@example.com',
    mobile: '+1 (555) •••-4821',
    location: 'Harborview',
    registrationDate: '2026-12-01',
    totalBookings: 1,
    accountStatus: 'Inactive',
    photo: buildCustomerAvatar('TR', '#F1F5F9', '#64748B'),
    bookingHistory: [],
  },
];
