import { pathToFileURL } from 'node:url';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { Category } from '../models/Category.js';

export const INITIAL_CATEGORIES = [
  {
    name: 'Electrician',
    slug: 'electrician',
    iconKey: 'Zap',
    description:
      'Licensed wiring, circuit breaker upgrades, lighting installation, and electrical fault diagnostics.',
    popularTags: ['Panel Upgrade', 'Outlet Repair', 'Ceiling Fan', 'EV Charger'],
    startingPrice: 45,
  },
  {
    name: 'Plumber',
    slug: 'plumber',
    iconKey: 'Droplets',
    description:
      'Leak detection, pipe repair, drain clearing, faucet replacement, and water heater servicing.',
    popularTags: ['Leak Fix', 'Drain Cleaning', 'Water Heater', 'Pipe Install'],
    startingPrice: 40,
  },
  {
    name: 'Carpenter',
    slug: 'carpenter',
    iconKey: 'Hammer',
    description:
      'Custom cabinetry, door alignment, furniture assembly, shelving, and interior wood repairs.',
    popularTags: ['Door Repair', 'Custom Shelves', 'Cabinet Fix', 'Deck Trim'],
    startingPrice: 42,
  },
  {
    name: 'Painter',
    slug: 'painter',
    iconKey: 'Paintbrush',
    description:
      'Interior and exterior wall painting, drywall patching, priming, and clean finish coats.',
    popularTags: ['Room Painting', 'Wall Patching', 'Trim & Doors', 'Exterior'],
    startingPrice: 55,
  },
  {
    name: 'Cleaning',
    slug: 'cleaning',
    iconKey: 'Sparkles',
    description:
      'Deep home cleaning, move-in/move-out sanitization, kitchen detailing, and upholstery care.',
    popularTags: ['Deep Clean', 'Move-Out', 'Kitchen & Bath', 'Window Wash'],
    startingPrice: 35,
  },
  {
    name: 'AC Repair',
    slug: 'ac-repair',
    iconKey: 'Wind',
    description:
      'AC diagnostics, seasonal tune-ups, refrigerant checks, filter cleaning, and thermostat setup.',
    popularTags: ['AC Tune-Up', 'Cooling Fix', 'Filter Service', 'Thermostat'],
    startingPrice: 50,
  },
  {
    name: 'Appliance Repair',
    slug: 'appliance-repair',
    iconKey: 'Wrench',
    description:
      'Same-week diagnostics and repair for refrigerators, washers, dryers, dishwashers, and ovens.',
    popularTags: ['Washer Fix', 'Fridge Repair', 'Dishwasher', 'Oven Service'],
    startingPrice: 48,
  },
  {
    name: 'Gardening',
    slug: 'gardening',
    iconKey: 'Trees',
    description:
      'Lawn mowing, hedge trimming, seasonal pruning, soil prep, and patio garden upkeep.',
    popularTags: ['Lawn Care', 'Hedge Trim', 'Tree Pruning', 'Yard Cleanup'],
    startingPrice: 38,
  },
  {
    name: 'Driver',
    slug: 'driver',
    iconKey: 'Car',
    description:
      'Reliable personal drivers for airport transfers, daily commutes, medical visits, and local trips.',
    popularTags: ['Full-Day Drive', 'Airport Run', 'City Errands', 'Chauffeur'],
    startingPrice: 30,
  },
  {
    name: 'Home Helper',
    slug: 'home-helper',
    iconKey: 'Home',
    description:
      'General household assistance, heavy lifting, organizing, mounting, and seasonal home tasks.',
    popularTags: ['TV Mounting', 'Furniture Move', 'Home Setup', 'Handyman'],
    startingPrice: 32,
  },
  {
    name: 'Caregiver',
    slug: 'caregiver',
    iconKey: 'HeartHandshake',
    description:
      'Vetted in-home companion care, senior daily support, mobility help, and post-recovery assistance.',
    popularTags: ['Senior Care', 'Daily Support', 'Companionship', 'Meal Prep'],
    startingPrice: 36,
  },
  {
    name: 'Other Services',
    slug: 'other-services',
    iconKey: 'LayoutGrid',
    description:
      'Custom local requests including locksmithing, pest inspection, waterproofing, and tech setup.',
    popularTags: ['Locksmith', 'Pest Check', 'Smart Home', 'Custom Task'],
    startingPrice: 40,
  },
];

async function run() {
  try {
    await connectDatabase();

    for (const cat of INITIAL_CATEGORIES) {
      await Category.updateOne(
        { slug: cat.slug },
        { $setOnInsert: { ...cat, isActive: true } },
        { upsert: true }
      );
    }

    console.log(
      `Seeded/verified ${INITIAL_CATEGORIES.length} service categories successfully.`
    );
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('Category seeding failed:', error.message);
    await disconnectDatabase();
    process.exit(1);
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  run();
}
