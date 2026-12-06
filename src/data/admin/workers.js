function buildWorkerAvatar(initials, bgHex, textHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
    <rect width="80" height="80" rx="14" fill="${bgHex}"/>
    <text x="40" y="47" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="700" fill="${textHex}">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildDemoWorkImage(label, accentHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <rect width="320" height="200" rx="12" fill="#F7F9FC"/>
    <rect x="16" y="16" width="288" height="168" rx="8" fill="#FFFFFF" stroke="#E5EAF1" stroke-width="2"/>
    <circle cx="80" cy="100" r="32" fill="${accentHex}" opacity="0.16"/>
    <text x="132" y="96" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#172033">${label}</text>
    <text x="132" y="118" font-family="Inter, Arial, sans-serif" font-size="11" fill="#64748B">Demo portfolio sample</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_ADMIN_WORKERS = [
  {
    id: 'WRK-201',
    name: 'Marcus Vance',
    email: 'marcus.v***@example.com',
    phone: '+1 (555) •••-8821',
    profession: 'Master Electrician',
    skills: ['Circuit Panels', 'EV Chargers', 'GFCI Outlets'],
    experienceYears: 11,
    serviceLocation: 'Downtown & Midtown',
    serviceCategories: ['Electrician', 'AC Repair'],
    serviceAreas: ['Downtown & Midtown', 'Westside District', 'Harborview'],
    startingPrice: 45,
    rating: 4.9,
    completedJobs: 420,
    verificationStatus: 'Verified',
    accountStatus: 'Active',
    joinedDate: '2026-08-10',
    photo: buildWorkerAvatar('MV', '#EBF1F8', '#173B68'),
    portfolio: [
      { id: 'wp-1', title: '200A Panel Upgrade', imageUrl: buildDemoWorkImage('200A Panel Upgrade', '#173B68') },
      { id: 'wp-2', title: 'EV Wall Charger', imageUrl: buildDemoWorkImage('EV Wall Charger', '#14B8A6') },
    ],
    documents: [
      { id: 'doc-1', name: 'Demo_Govt_ID.pdf', status: 'Reviewed (Demo)', submittedAt: '2026-08-11' },
      { id: 'doc-2', name: 'Demo_Master_Electrician_License.pdf', status: 'Reviewed (Demo)', submittedAt: '2026-08-11' },
    ],
    verificationHistory: [
      { date: '2026-08-12', action: 'Verified', note: 'Demo credentials approved.' },
    ],
  },
  {
    id: 'WRK-202',
    name: 'Elena Rostova',
    email: 'elena.r***@example.com',
    phone: '+1 (555) •••-4410',
    profession: 'Senior Plumbing Specialist',
    skills: ['Leak Detection', 'Water Heaters', 'Pipe Repair'],
    experienceYears: 9,
    serviceLocation: 'Downtown & Midtown',
    serviceCategories: ['Plumber'],
    serviceAreas: ['Downtown & Midtown', 'Oakwood & Eastside'],
    startingPrice: 40,
    rating: 4.9,
    completedJobs: 385,
    verificationStatus: 'Verified',
    accountStatus: 'Active',
    joinedDate: '2026-09-04',
    photo: buildWorkerAvatar('ER', '#E6F8F6', '#0D9488'),
    portfolio: [
      { id: 'wp-3', title: 'Tankless Heater Setup', imageUrl: buildDemoWorkImage('Tankless Heater', '#14B8A6') },
    ],
    documents: [
      { id: 'doc-3', name: 'Demo_Identity_Record.pdf', status: 'Reviewed (Demo)', submittedAt: '2026-09-04' },
    ],
    verificationHistory: [
      { date: '2026-09-05', action: 'Verified', note: 'Approved for direct bookings.' },
    ],
  },
  {
    id: 'WRK-203',
    name: 'Kevin Morales',
    email: 'kevin.m***@example.com',
    phone: '+1 (555) •••-6512',
    profession: 'AC & Refrigeration Technician',
    skills: ['Split AC Service', 'Compressor Check', 'Thermostats'],
    experienceYears: 6,
    serviceLocation: 'Westside District',
    serviceCategories: ['AC Repair', 'Appliance Repair'],
    serviceAreas: ['Westside District', 'Downtown & Midtown'],
    startingPrice: 50,
    rating: 4.6,
    completedJobs: 18,
    verificationStatus: 'Pending Verification',
    accountStatus: 'Active',
    joinedDate: '2026-12-03',
    photo: buildWorkerAvatar('KM', '#EBF1F8', '#173B68'),
    portfolio: [
      { id: 'wp-4', title: 'Split AC Coil Service', imageUrl: buildDemoWorkImage('Split AC Service', '#173B68') },
    ],
    documents: [
      { id: 'doc-4', name: 'Demo_HVAC_Certificate.pdf', status: 'Awaiting Review (Demo)', submittedAt: '2026-12-03' },
      { id: 'doc-5', name: 'Demo_Photo_ID.pdf', status: 'Awaiting Review (Demo)', submittedAt: '2026-12-03' },
    ],
    verificationHistory: [
      { date: '2026-12-03', action: 'Submitted', note: 'Application queued for admin verification.' },
    ],
  },
  {
    id: 'WRK-204',
    name: 'Aisha Khan',
    email: 'aisha.k***@example.com',
    phone: '+1 (555) •••-9930',
    profession: 'Residential Cleaning Specialist',
    skills: ['Deep Cleaning', 'Move-Out Prep', 'Sanitization'],
    experienceYears: 5,
    serviceLocation: 'Northgate Area',
    serviceCategories: ['Cleaning', 'Home Helper'],
    serviceAreas: ['Northgate Area', 'Oakwood & Eastside'],
    startingPrice: 35,
    rating: 4.8,
    completedJobs: 12,
    verificationStatus: 'Pending Verification',
    accountStatus: 'Active',
    joinedDate: '2026-12-04',
    photo: buildWorkerAvatar('AK', '#E6F8F6', '#0D9488'),
    portfolio: [],
    documents: [
      { id: 'doc-6', name: 'Demo_ID_Front.pdf', status: 'Awaiting Review (Demo)', submittedAt: '2026-12-04' },
    ],
    verificationHistory: [
      { date: '2026-12-04', action: 'Submitted', note: 'Profile and ID placeholder submitted.' },
    ],
  },
  {
    id: 'WRK-205',
    name: 'Victor Alvarez',
    email: 'victor.a***@example.com',
    phone: '+1 (555) •••-7218',
    profession: 'Interior & Exterior Painter',
    skills: ['Drywall Prep', 'Interior Coats', 'Trim Finish'],
    experienceYears: 8,
    serviceLocation: 'Harborview',
    serviceCategories: ['Painter'],
    serviceAreas: ['Harborview'],
    startingPrice: 55,
    rating: 4.7,
    completedJobs: 7,
    verificationStatus: 'Pending Verification',
    accountStatus: 'Active',
    joinedDate: '2026-12-05',
    photo: buildWorkerAvatar('VA', '#EBF1F8', '#173B68'),
    portfolio: [
      { id: 'wp-5', title: 'Living Room Repaint', imageUrl: buildDemoWorkImage('Living Room Repaint', '#14B8A6') },
    ],
    documents: [
      { id: 'doc-7', name: 'Demo_Trade_Reference.pdf', status: 'Awaiting Review (Demo)', submittedAt: '2026-12-05' },
    ],
    verificationHistory: [
      { date: '2026-12-05', action: 'Submitted', note: 'New worker registration received.' },
    ],
  },
  {
    id: 'WRK-206',
    name: 'Sofia Alvarez',
    email: 'sofia.a***@example.com',
    phone: '+1 (555) •••-3108',
    profession: 'Home Cleaning Lead',
    skills: ['Deep Cleaning', 'Kitchen Detailing', 'Eco Supplies'],
    experienceYears: 7,
    serviceLocation: 'Downtown & Midtown',
    serviceCategories: ['Cleaning'],
    serviceAreas: ['Downtown & Midtown', 'Westside District'],
    startingPrice: 35,
    rating: 5.0,
    completedJobs: 540,
    verificationStatus: 'Verified',
    accountStatus: 'Active',
    joinedDate: '2026-08-22',
    photo: buildWorkerAvatar('SA', '#E6F8F6', '#0D9488'),
    portfolio: [],
    documents: [
      { id: 'doc-8', name: 'Demo_Identity_Verified.pdf', status: 'Reviewed (Demo)', submittedAt: '2026-08-22' },
    ],
    verificationHistory: [
      { date: '2026-08-23', action: 'Verified', note: 'Approved.' },
    ],
  },
  {
    id: 'WRK-207',
    name: 'Robert Miller',
    email: 'robert.m***@example.com',
    phone: '+1 (555) •••-5401',
    profession: 'Custom Finish Carpenter',
    skills: ['Cabinet Repair', 'Door Fitting', 'Custom Shelving'],
    experienceYears: 14,
    serviceLocation: 'Northgate Area',
    serviceCategories: ['Carpenter'],
    serviceAreas: ['Northgate Area'],
    startingPrice: 42,
    rating: 4.8,
    completedJobs: 275,
    verificationStatus: 'Verified',
    accountStatus: 'Suspended',
    joinedDate: '2026-09-12',
    photo: buildWorkerAvatar('RM', '#FEE2E2', '#DC2626'),
    portfolio: [],
    documents: [
      { id: 'doc-9', name: 'Demo_Carpentry_Record.pdf', status: 'Reviewed (Demo)', submittedAt: '2026-09-12' },
    ],
    verificationHistory: [
      { date: '2026-09-13', action: 'Verified', note: 'Approved.' },
      { date: '2026-11-28', action: 'Suspended', note: 'Temporarily suspended pending schedule compliance review (Demo).' },
    ],
  },
  {
    id: 'WRK-208',
    name: 'Raymond Blake',
    email: 'raymond.b***@example.com',
    phone: '+1 (555) •••-1044',
    profession: 'Appliance Technician',
    skills: ['Washers', 'Dryers'],
    experienceYears: 3,
    serviceLocation: 'Oakwood & Eastside',
    serviceCategories: ['Appliance Repair'],
    serviceAreas: ['Oakwood & Eastside'],
    startingPrice: 48,
    rating: 4.1,
    completedJobs: 0,
    verificationStatus: 'Rejected',
    accountStatus: 'Active',
    joinedDate: '2026-11-20',
    photo: buildWorkerAvatar('RB', '#F1F5F9', '#64748B'),
    portfolio: [],
    documents: [
      { id: 'doc-10', name: 'Demo_Expired_Cert.pdf', status: 'Declined (Demo)', submittedAt: '2026-11-20' },
    ],
    verificationHistory: [
      { date: '2026-11-21', action: 'Rejected', note: 'Uploaded credential placeholder expired (Demo).' },
    ],
  },
];
