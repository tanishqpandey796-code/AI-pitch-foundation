import {
  Zap,
  Droplets,
  Hammer,
  Paintbrush,
  Sparkles,
  Wind,
  Wrench,
  Trees,
  Car,
  Home,
  HeartHandshake,
  LayoutGrid,
} from 'lucide-react';

export const CATEGORY_ICONS = {
  Zap,
  Droplets,
  Hammer,
  Paintbrush,
  Sparkles,
  Wind,
  Wrench,
  Trees,
  Car,
  Home,
  HeartHandshake,
  LayoutGrid,
};

export const CATEGORY_ICON_OPTIONS = Object.keys(CATEGORY_ICONS).map((key) => ({
  value: key,
  label: key,
}));

function buildCategoryBanner(name, accentHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120">
    <rect width="240" height="120" rx="10" fill="#F7F9FC"/>
    <rect x="10" y="10" width="220" height="100" rx="8" fill="#FFFFFF" stroke="#E5EAF1" stroke-width="2"/>
    <circle cx="48" cy="60" r="22" fill="${accentHex}" opacity="0.16"/>
    <text x="84" y="56" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#172033">${name}</text>
    <text x="84" y="74" font-family="Inter, Arial, sans-serif" font-size="11" fill="#64748B">Category visual (demo)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_ADMIN_CATEGORIES = [
  {
    id: 'CAT-01',
    name: 'Electrician',
    iconKey: 'Zap',
    description: 'Licensed wiring, circuit panels, lighting, and electrical fault repair.',
    imageUrl: buildCategoryBanner('Electrician', '#173B68'),
    workersCount: 28,
    status: 'Active',
  },
  {
    id: 'CAT-02',
    name: 'Plumber',
    iconKey: 'Droplets',
    description: 'Leak detection, pipe fittings, drain clearing, and water heaters.',
    imageUrl: buildCategoryBanner('Plumber', '#14B8A6'),
    workersCount: 34,
    status: 'Active',
  },
  {
    id: 'CAT-03',
    name: 'Carpenter',
    iconKey: 'Hammer',
    description: 'Door alignment, cabinetry, custom shelving, and interior wood repairs.',
    imageUrl: buildCategoryBanner('Carpenter', '#173B68'),
    workersCount: 19,
    status: 'Active',
  },
  {
    id: 'CAT-04',
    name: 'Painter',
    iconKey: 'Paintbrush',
    description: 'Interior/exterior wall painting, drywall patching, and trim coats.',
    imageUrl: buildCategoryBanner('Painter', '#14B8A6'),
    workersCount: 22,
    status: 'Active',
  },
  {
    id: 'CAT-05',
    name: 'Cleaning',
    iconKey: 'Sparkles',
    description: 'Deep home cleaning, kitchen/bath sanitization, and move-out prep.',
    imageUrl: buildCategoryBanner('Cleaning', '#173B68'),
    workersCount: 41,
    status: 'Active',
  },
  {
    id: 'CAT-06',
    name: 'AC Repair',
    iconKey: 'Wind',
    description: 'AC diagnostics, seasonal servicing, coil cleaning, and thermostats.',
    imageUrl: buildCategoryBanner('AC Repair', '#14B8A6'),
    workersCount: 24,
    status: 'Active',
  },
  {
    id: 'CAT-07',
    name: 'Appliance Repair',
    iconKey: 'Wrench',
    description: 'Diagnostics and repair for washers, refrigerators, ovens, and dryers.',
    imageUrl: buildCategoryBanner('Appliance Repair', '#173B68'),
    workersCount: 17,
    status: 'Active',
  },
  {
    id: 'CAT-08',
    name: 'Gardening',
    iconKey: 'Trees',
    description: 'Lawn mowing, hedge shaping, seasonal pruning, and yard upkeep.',
    imageUrl: buildCategoryBanner('Gardening', '#14B8A6'),
    workersCount: 15,
    status: 'Active',
  },
  {
    id: 'CAT-09',
    name: 'Driver',
    iconKey: 'Car',
    description: 'Personal drivers for airport transfers, errands, and scheduled rides.',
    imageUrl: buildCategoryBanner('Driver', '#173B68'),
    workersCount: 21,
    status: 'Active',
  },
  {
    id: 'CAT-10',
    name: 'Home Helper',
    iconKey: 'Home',
    description: 'General household tasks, TV mounting, organizing, and lifting help.',
    imageUrl: buildCategoryBanner('Home Helper', '#14B8A6'),
    workersCount: 26,
    status: 'Active',
  },
  {
    id: 'CAT-11',
    name: 'Caregiver',
    iconKey: 'HeartHandshake',
    description: 'Vetted in-home companion care and daily senior assistance.',
    imageUrl: buildCategoryBanner('Caregiver', '#173B68'),
    workersCount: 18,
    status: 'Active',
  },
  {
    id: 'CAT-12',
    name: 'Other Services',
    iconKey: 'LayoutGrid',
    description: 'Custom local tasks such as locksmithing, smart home, and pest checks.',
    imageUrl: buildCategoryBanner('Other Services', '#14B8A6'),
    workersCount: 14,
    status: 'Active',
  },
];
