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

export const CATEGORY_ICON_MAP = {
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

export const CATEGORY_ICON_OPTIONS = Object.keys(CATEGORY_ICON_MAP).map(
  (key) => ({
    value: key,
    label: key,
  })
);

export function getCategoryIcon(iconKey) {
  return CATEGORY_ICON_MAP[iconKey] || Wrench;
}
