export const WORKER_SERVICE_CATEGORIES = [
  'Electrician',
  'AC Repair',
  'Appliance Repair',
  'Home Helper',
  'Other Services',
];

export const INITIAL_WORKER_SERVICES = [
  {
    id: 'ws-1',
    title: 'Electrical Safety & Panel Inspection',
    category: 'Electrician',
    description:
      'Full 24-point breaker panel inspection, thermal check, grounding test, and circuit labeling.',
    price: 45,
    pricingType: 'starting',
    duration: '60 mins',
    available: true,
  },
  {
    id: 'ws-2',
    title: 'EV Home Charger Circuit Installation',
    category: 'Electrician',
    description:
      'Dedicated 240V NEMA 14-50 or hardwired Level 2 EV charger circuit setup with load calculation.',
    price: 185,
    pricingType: 'starting',
    duration: '2–3 hours',
    available: true,
  },
  {
    id: 'ws-3',
    title: 'GFCI Outlet & Smart Switch Upgrade',
    category: 'Electrician',
    description:
      'Replacement of outdated outlets or switches with code-compliant GFCI or smart dimmers.',
    price: 95,
    pricingType: 'fixed',
    duration: '90 mins',
    available: true,
  },
  {
    id: 'ws-4',
    title: 'Ceiling Fan & Lighting Fixture Mount',
    category: 'Electrician',
    description:
      'Safe mounting, balancing, and wiring for ceiling fans, chandeliers, and recessed fixtures.',
    price: 85,
    pricingType: 'fixed',
    duration: '90 mins',
    available: true,
  },
  {
    id: 'ws-5',
    title: 'Thermostat & Low-Voltage Control Check',
    category: 'AC Repair',
    description:
      'Smart thermostat installation, C-wire adapter setup, and HVAC control voltage testing.',
    price: 65,
    pricingType: 'starting',
    duration: '60 mins',
    available: false,
  },
];
