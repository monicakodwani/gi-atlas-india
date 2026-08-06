/**
 * Reusable counting functions over the normalized dataset.
 *
 * These are used by the map, the state index, the category pages and the
 * homepage statistics so every surface reports identical numbers.
 *
 * Counting rule (stated wherever counts appear): an entry counts once for
 * every state it is associated with, so multi-state entries appear in each
 * associated state's count.
 */

import type { GiItem } from '../data/types';

export function countByState(items: GiItem[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    for (const state of item.states) {
      counts.set(state, (counts.get(state) ?? 0) + 1);
    }
  }
  return counts;
}

export function countByCategory(items: GiItem[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  }
  return counts;
}

export function filingYears(items: GiItem[]): number[] {
  return items.flatMap((item) =>
    item.filingDates.map((d) => Number.parseInt(d.slice(0, 4), 10)),
  );
}

export function filingYearRange(
  items: GiItem[],
): { min: number; max: number } | null {
  const years = filingYears(items);
  if (years.length === 0) return null;
  return { min: Math.min(...years), max: Math.max(...years) };
}

export function filingYearHistogram(items: GiItem[]): Map<number, number> {
  const hist = new Map<number, number>();
  for (const year of filingYears(items)) {
    hist.set(year, (hist.get(year) ?? 0) + 1);
  }
  return new Map([...hist.entries()].sort((a, b) => a[0] - b[0]));
}

export function multiStateItems(items: GiItem[]): GiItem[] {
  return items.filter((item) => item.scope === 'multi-state');
}
