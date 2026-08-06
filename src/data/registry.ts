/**
 * Typed access to the normalized registry dataset.
 *
 * Set the environment variable GI_DATA=sample to build the site against the
 * ~30-record representative sample (Phase 3 development mode) instead of the
 * full catalog. This module only runs at build time (static generation).
 */

import fullData from '../../data/normalized/gi-items.json';
import sampleData from '../../data/normalized/sample/gi-items.sample.json';
import statsData from '../../data/normalized/stats.json';
import type { GiItem, RegistryFile, StatsFile } from './types';

const useSample = process.env.GI_DATA === 'sample';

const registry = (useSample ? sampleData : fullData) as unknown as RegistryFile;

export const dataMode: 'sample' | 'full' = useSample ? 'sample' : 'full';

/** Pipeline-generated stats over the FULL dataset (download artifact). */
export const pipelineStats = statsData as unknown as StatsFile;

export const registrySource = registry.source;

/** All records, in registry (serial number) order. */
export const allItems: GiItem[] = registry.items;

export const itemBySlug: Map<string, GiItem> = new Map(
  allItems.map((item) => [item.slug, item]),
);

/** All canonical state/UT names present in the dataset, alphabetical. */
export const allStates: string[] = [
  ...new Set(allItems.flatMap((item) => item.states)),
].sort((a, b) => a.localeCompare(b));

/** All normalized category slugs present, by descending frequency. */
export const allCategories: string[] = [
  ...new Set(allItems.map((item) => item.category)),
];

export function itemsForState(state: string): GiItem[] {
  return allItems.filter((item) => item.states.includes(state));
}

export function itemsForCategory(category: string): GiItem[] {
  return allItems.filter((item) => item.category === category);
}

/** Related entries for a GI page: same state or same category, closest first. */
export function relatedItems(item: GiItem, limit = 6): GiItem[] {
  const scored = allItems
    .filter((other) => other.slug !== item.slug)
    .map((other) => {
      let score = 0;
      if (other.states.some((s) => item.states.includes(s))) score += 2;
      if (other.category === item.category) score += 1;
      return { other, score };
    })
    .filter(({ score }) => score > 0);
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ other }) => other);
}
