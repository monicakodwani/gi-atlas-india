import type { CategorySlug } from '../data/types';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** "2004-04-02" → "2 April 2004". Returns the input if not ISO-shaped. */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const [, year, month, day] = m;
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

export const CATEGORY_LABELS: Record<string, string> = {
  agricultural: 'Agricultural',
  handicraft: 'Handicraft',
  'food-stuff': 'Food Stuff',
  manufactured: 'Manufactured',
  natural: 'Natural',
  other: 'Unclassified',
};

/**
 * Small accent color per category, used only for the identifying dot next
 * to category labels (never as the sole carrier of information — the label
 * text is always present).
 */
export const CATEGORY_COLORS: Record<string, string> = {
  agricultural: 'var(--color-leaf)',
  handicraft: 'var(--color-clay)',
  'food-stuff': 'var(--color-turmeric)',
  manufactured: 'var(--color-iron)',
  natural: 'var(--color-pond)',
  other: 'var(--color-ink-faint)',
};

export function categoryLabel(slug: CategorySlug | string): string {
  return CATEGORY_LABELS[slug] ?? slug;
}

/** "Madhya Pradesh, Maharashtra" for display. */
export function stateList(states: string[]): string {
  return states.join(', ');
}
