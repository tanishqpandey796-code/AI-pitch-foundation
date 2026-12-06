/**
 * Generates a crisp local SVG avatar data URI for demo customer previews.
 */
function buildDemoAvatar(initials, bgHex, textHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <rect width="96" height="96" rx="16" fill="${bgHex}"/>
    <text x="48" y="55" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="700" fill="${textHex}">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Generates a crisp local SVG attachment preview for demo job photos.
 */
function buildAttachmentPreview(label, accentHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280">
    <rect width="480" height="280" rx="14" fill="#F7F9FC"/>
    <rect x="24" y="24" width="432" height="232" rx="10" fill="#FFFFFF" stroke="#E5EAF1" stroke-width="2"/>
    <rect x="64" y="64" width="120" height="152" rx="8" fill="#EBF1F8" stroke="${accentHex}" stroke-width="2"/>
    <rect x="84" y="88" width="80" height="18" rx="4" fill="${accentHex}" opacity="0.25"/>
    <rect x="84" y="118" width="80" height="18" rx="4" fill="${accentHex}" opacity="0.25"/>
    <rect x="84" y="148" width="80" height="18" rx="4" fill="#14B8A6" opacity="0.35"/>
    <text x="214" y="126" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="#172033">${label}</text>
    <text x="214" y="152" font-family="Inter, Arial, sans-serif" font-size="13" fill="#64748B">Demo attachment preview (sample image)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_DATA_NOTICE =
  'Demo mock data for UI preview only — no real customer records or live backend transactions.';

export const INITIAL_WORKER_REQUESTS = [
  {
    id: 'REQ-4105',
    customerName: 'Sarah Jenkins',
    customerPhoto: buildDemoAvatar('SJ', '#EBF1F8', '#173B68'),
    customerLocation: 'Downtown & Midtown',
    address: '140 Elm Street, Apt 6C (Demo)',
    customerPhoneMask: '+1 (555) •••-2019',
    serviceCategory: 'Electrician',
    serviceTitle: 'Main Breaker Panel Inspection & Label',
    requestedDate: '2026-12-09',
    requestedTime: '10:00 AM - 12:00 PM',
    description:
      'Kitchen circuit breaker trips whenever the microwave and toaster run together. Would like an inspection and load check.',
    attachmentPreview: {
      url: buildAttachmentPreview('Breaker Panel Photo', '#173B68'),
      caption: 'Hallway sub-panel (demo preview)',
    },
    estimatedPrice: 75,
    paymentMethod: 'Direct Cash / Digital on Completion (Demo)',
    status: 'Pending',
    createdAt: '22 mins ago',
    timeline: [
      { step: 'Request Submitted', timestamp: '22 mins ago', note: 'Customer requested direct visit.' },
    ],
  },
  {
    id: 'REQ-4104',
    customerName: 'Michael Torres',
    customerPhoto: buildDemoAvatar('MT', '#E6F8F6', '#0D9488'),
    customerLocation: 'Westside District',
    address: '78 Harbor Blvd, Unit 12 (Demo)',
    customerPhoneMask: '+1 (555) •••-7741',
    serviceCategory: 'Electrician',
    serviceTitle: 'Smart Dimmer Switch Installation (3 Units)',
    requestedDate: '2026-12-10',
    requestedTime: '02:00 PM - 04:00 PM',
    description:
      'Need three living room toggle switches replaced with neutral-wire smart dimmers. Switches already purchased.',
    attachmentPreview: {
      url: buildAttachmentPreview('Switch Box Photo', '#14B8A6'),
      caption: '3-gang wall switch box (demo preview)',
    },
    estimatedPrice: 110,
    paymentMethod: 'Direct Cash / Digital on Completion (Demo)',
    status: 'Pending',
    createdAt: '1 hour ago',
    timeline: [
      { step: 'Request Submitted', timestamp: '1 hour ago', note: 'Customer requested direct visit.' },
    ],
  },
  {
    id: 'REQ-4101',
    customerName: 'Claire Bennett',
    customerPhoto: buildDemoAvatar('CB', '#EBF1F8', '#173B68'),
    customerLocation: 'Harborview',
    address: '305 Pier Road, Suite 4 (Demo)',
    customerPhoneMask: '+1 (555) •••-5388',
    serviceCategory: 'AC Repair',
    serviceTitle: 'Thermostat Wiring & Cooling Check',
    requestedDate: '2026-12-11',
    requestedTime: '09:00 AM - 11:00 AM',
    description:
      'Hallway thermostat screen flickers intermittently and fails to trigger compressor on first cycle.',
    attachmentPreview: null,
    estimatedPrice: 65,
    paymentMethod: 'Direct Cash / Digital on Completion (Demo)',
    status: 'Pending',
    createdAt: '3 hours ago',
    timeline: [
      { step: 'Request Submitted', timestamp: '3 hours ago', note: 'Customer requested direct visit.' },
    ],
  },
];

export const INITIAL_WORKER_BOOKINGS = [
  {
    id: 'WB-3095',
    customerName: 'Daniela Ortiz',
    customerPhoto: buildDemoAvatar('DO', '#E6F8F6', '#0D9488'),
    customerLocation: 'Downtown & Midtown',
    address: '215 Oakridge Ave, Apt 2A (Demo)',
    customerPhoneMask: '+1 (555) •••-9012',
    serviceCategory: 'Electrician',
    serviceTitle: 'EV Wall Charger Dedicated Circuit',
    date: '2026-12-07',
    timeSlot: '01:00 PM - 03:30 PM',
    description:
      'Install NEMA 14-50 outlet in detached garage adjacent to main 200A panel.',
    estimatedPrice: 185,
    finalPrice: null,
    paymentMethod: 'Direct Cash / Digital on Completion (Demo)',
    status: 'In Progress',
    cancellationReason: '',
    timeline: [
      { step: 'Pending', timestamp: 'Dec 5, 09:15 AM', note: 'Customer submitted request.' },
      { step: 'Accepted', timestamp: 'Dec 5, 09:28 AM', note: 'Worker accepted request.' },
      { step: 'Confirmed', timestamp: 'Dec 5, 09:30 AM', note: 'Appointment slot confirmed.' },
      { step: 'In Progress', timestamp: 'Dec 7, 01:05 PM', note: 'Arrived on site and started work.' },
    ],
  },
  {
    id: 'WB-3092',
    customerName: 'Andrew Kim',
    customerPhoto: buildDemoAvatar('AK', '#EBF1F8', '#173B68'),
    customerLocation: 'Westside District',
    address: '54 Willow Court (Demo)',
    customerPhoneMask: '+1 (555) •••-3345',
    serviceCategory: 'Electrician',
    serviceTitle: 'Ceiling Fan & Recessed Lighting Setup',
    date: '2026-12-08',
    timeSlot: '10:00 AM - 12:00 PM',
    description:
      'Replace existing bedroom fixture with balanced ceiling fan and test wall speed controller.',
    estimatedPrice: 95,
    finalPrice: null,
    paymentMethod: 'Direct Cash / Digital on Completion (Demo)',
    status: 'Confirmed',
    cancellationReason: '',
    timeline: [
      { step: 'Pending', timestamp: 'Dec 6, 11:00 AM', note: 'Customer submitted request.' },
      { step: 'Accepted', timestamp: 'Dec 6, 11:14 AM', note: 'Worker accepted request.' },
      { step: 'Confirmed', timestamp: 'Dec 6, 11:15 AM', note: 'Appointment confirmed for Dec 8.' },
    ],
  },
  {
    id: 'WB-3090',
    customerName: 'Nadia Patel',
    customerPhoto: buildDemoAvatar('NP', '#E6F8F6', '#0D9488'),
    customerLocation: 'Downtown & Midtown',
    address: '880 Pine Street, Unit 9 (Demo)',
    customerPhoneMask: '+1 (555) •••-6104',
    serviceCategory: 'Electrician',
    serviceTitle: 'GFCI Outlet Upgrade (Kitchen & Bath)',
    date: '2026-12-09',
    timeSlot: '03:00 PM - 05:00 PM',
    description:
      'Upgrade four older two-prong outlets near wet areas to code-compliant GFCI receptacles.',
    estimatedPrice: 120,
    finalPrice: null,
    paymentMethod: 'Direct Cash / Digital on Completion (Demo)',
    status: 'Upcoming',
    cancellationReason: '',
    timeline: [
      { step: 'Pending', timestamp: 'Dec 6, 01:20 PM', note: 'Customer submitted request.' },
      { step: 'Accepted', timestamp: 'Dec 6, 01:40 PM', note: 'Worker accepted request.' },
      { step: 'Confirmed', timestamp: 'Dec 6, 01:41 PM', note: 'Scheduled for Dec 9.' },
    ],
  },
  {
    id: 'WB-3081',
    customerName: 'Hannah Brooks',
    customerPhoto: buildDemoAvatar('HB', '#EBF1F8', '#173B68'),
    customerLocation: 'Harborview',
    address: '19 Bayview Terrace (Demo)',
    customerPhoneMask: '+1 (555) •••-8420',
    serviceCategory: 'Electrician',
    serviceTitle: 'Whole-Home Surge Protector Install',
    date: '2026-12-03',
    timeSlot: '09:30 AM - 11:30 AM',
    description:
      'Installed Type 2 surge protection device at main service panel and verified grounding.',
    estimatedPrice: 160,
    finalPrice: 160,
    paymentMethod: 'Direct Cash / Digital on Completion (Demo)',
    status: 'Completed',
    cancellationReason: '',
    timeline: [
      { step: 'Pending', timestamp: 'Dec 1, 02:00 PM', note: 'Customer submitted request.' },
      { step: 'Accepted', timestamp: 'Dec 1, 02:18 PM', note: 'Worker accepted request.' },
      { step: 'Confirmed', timestamp: 'Dec 1, 02:19 PM', note: 'Confirmed for Dec 3.' },
      { step: 'In Progress', timestamp: 'Dec 3, 09:35 AM', note: 'Work started on panel.' },
      { step: 'Completed', timestamp: 'Dec 3, 11:10 AM', note: 'Tested and completed.' },
    ],
  },
  {
    id: 'WB-3074',
    customerName: 'Greg Foster',
    customerPhoto: buildDemoAvatar('GF', '#E6F8F6', '#0D9488'),
    customerLocation: 'Westside District',
    address: '442 Maple Crest (Demo)',
    customerPhoneMask: '+1 (555) •••-1190',
    serviceCategory: 'Appliance Repair',
    serviceTitle: 'Oven Heating Element Diagnostics',
    date: '2026-11-29',
    timeSlot: '02:00 PM - 04:00 PM',
    description:
      'Diagnosed faulty bake element and restored 240V terminal connection.',
    estimatedPrice: 85,
    finalPrice: 90,
    paymentMethod: 'Direct Cash / Digital on Completion (Demo)',
    status: 'Completed',
    cancellationReason: '',
    timeline: [
      { step: 'Pending', timestamp: 'Nov 27, 04:10 PM', note: 'Request created.' },
      { step: 'Confirmed', timestamp: 'Nov 27, 04:25 PM', note: 'Confirmed.' },
      { step: 'In Progress', timestamp: 'Nov 29, 02:05 PM', note: 'Started diagnostics.' },
      { step: 'Completed', timestamp: 'Nov 29, 03:20 PM', note: 'Job completed.' },
    ],
  },
  {
    id: 'WB-3069',
    customerName: 'Lydia Stone',
    customerPhoto: buildDemoAvatar('LS', '#FEE2E2', '#DC2626'),
    customerLocation: 'Downtown & Midtown',
    address: '101 Market Street, Apt 8F (Demo)',
    customerPhoneMask: '+1 (555) •••-7003',
    serviceCategory: 'Electrician',
    serviceTitle: 'Track Lighting Replacement',
    date: '2026-11-26',
    timeSlot: '11:00 AM - 01:00 PM',
    description:
      'Replace hallway track lighting rail with 4-head LED bar.',
    estimatedPrice: 80,
    finalPrice: null,
    paymentMethod: 'Direct Cash / Digital on Completion (Demo)',
    status: 'Cancelled',
    cancellationReason: 'Customer rescheduled renovations to next month (Demo).',
    timeline: [
      { step: 'Pending', timestamp: 'Nov 24, 10:00 AM', note: 'Request created.' },
      { step: 'Confirmed', timestamp: 'Nov 24, 10:20 AM', note: 'Confirmed.' },
      { step: 'Cancelled', timestamp: 'Nov 25, 05:10 PM', note: 'Cancelled due to customer renovation delay.' },
    ],
  },
];
