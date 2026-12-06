function buildWorkerPhoto(initials, bgHex, accentHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <rect width="160" height="160" rx="24" fill="${bgHex}"/>
    <circle cx="80" cy="60" r="28" fill="${accentHex}" opacity="0.22"/>
    <path d="M34 148c0-25.4 20.6-46 46-46s46 20.6 46 46" fill="${accentHex}" opacity="0.18"/>
    <text x="80" y="70" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="700" fill="${accentHex}">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildPortfolioSvg(title, accentHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
    <rect width="480" height="300" rx="14" fill="#F7F9FC"/>
    <rect x="20" y="20" width="440" height="260" rx="12" fill="#FFFFFF" stroke="#E5EAF1" stroke-width="2"/>
    <rect x="44" y="48" width="160" height="160" rx="12" fill="#EBF1F8"/>
    <circle cx="124" cy="128" r="42" fill="${accentHex}" opacity="0.2"/>
    <path d="M128 96l-18 34h18l-8 30 24-38h-18l10-26z" fill="${accentHex}"/>
    <text x="228" y="114" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="#172033">${title}</text>
    <text x="228" y="142" font-family="Inter, Arial, sans-serif" font-size="13" fill="#64748B">Sample portfolio work preview (demo)</text>
    <rect x="228" y="164" width="120" height="28" rx="6" fill="#E6F8F6"/>
    <text x="288" y="182" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="600" fill="#0D9488">Completed Work</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const ALL_SERVICE_AREAS = [
  'Downtown & Midtown',
  'Westside District',
  'Northgate Area',
  'Oakwood & Eastside',
  'Harborview',
];

export const PHOTO_PRESETS = [
  {
    id: 'preset-navy',
    label: 'Navy Slate',
    url: buildWorkerPhoto('MV', '#EBF1F8', '#173B68'),
  },
  {
    id: 'preset-teal',
    label: 'Teal Accent',
    url: buildWorkerPhoto('MV', '#E6F8F6', '#0D9488'),
  },
  {
    id: 'preset-dark',
    label: 'Deep Navy',
    url: buildWorkerPhoto('MV', '#173B68', '#FFFFFF'),
  },
];

export const INITIAL_WORKER_PROFILE = {
  fullName: 'Marcus Vance',
  profession: 'Master Electrician',
  bio: 'Licensed independent residential electrician with 11 years of experience in service panels, EV charger wiring, smart home switches, and code-compliant safety upgrades.',
  photo: PHOTO_PRESETS[0].url,
  email: 'marcus.vance.demo@example.com',
  phone: '+1 (555) 390-8821',
  skills: [
    'Circuit Panels',
    'EV Charger Setup',
    'GFCI & Outlets',
    'Lighting Installation',
    'Fault Diagnostics',
  ],
  experienceYears: 11,
  serviceAreas: ['Downtown & Midtown', 'Westside District', 'Harborview'],
  baseRate: 45,
  emergencyRate: 65,
  pricingNotes:
    'Standard diagnostic visit starts at $45 and is credited toward approved repair work.',
  portfolio: [
    {
      id: 'pf-1',
      title: '200A Main Panel Upgrade',
      caption: 'Cleanly labeled 40-circuit residential panel replacement (demo).',
      imageUrl: buildPortfolioSvg('200A Main Panel', '#173B68'),
    },
    {
      id: 'pf-2',
      title: 'Level 2 EV Wall Charger',
      caption: 'Hardwired 48A garage charger with dedicated conduit (demo).',
      imageUrl: buildPortfolioSvg('EV Wall Charger', '#14B8A6'),
    },
    {
      id: 'pf-3',
      title: 'Recessed LED Kitchen Grid',
      caption: '6-zone dimmable warm LED ceiling installation (demo).',
      imageUrl: buildPortfolioSvg('LED Ceiling Grid', '#173B68'),
    },
  ],
  verification: {
    identityStatus: 'Verified (Demo)',
    licenseStatus: 'Pending Review (Demo)',
    documentName: 'Electrical_Trade_Credential_Demo.pdf',
    submittedDate: 'Dec 01, 2026',
    disclaimer:
      'Identity and trade credential verification shown here is demo-only UI state. No real document upload or verification check is performed.',
  },
  availability: {
    isAvailable: true,
    workingDays: 'Mon – Sat',
    workingHours: '08:00 AM – 06:00 PM',
  },
};
