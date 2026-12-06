/**
 * Generates an inline SVG initials avatar when a user record has no uploaded photo URL.
 */
export function buildInitialsAvatar(name = 'User', bgHex = '#EBF1F8', textHex = '#173B68') {
  const initials = String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'U';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <rect width="96" height="96" rx="16" fill="${bgHex}"/>
    <text x="48" y="56" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="700" fill="${textHex}">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
