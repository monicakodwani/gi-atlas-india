/** Loader for curated collections (src/data/collections.json). */

import collectionsData from './collections.json';
import { allItems, itemBySlug } from './registry';
import type { GiItem } from './types';

export interface CollectionDef {
  slug: string;
  title: string;
  description: string;
  selectionNote: string;
  selection:
    | { type: 'manual'; memberSlugs: string[] }
    | { type: 'categories'; categories: string[] }
    | { type: 'multi-state' }
    | { type: 'state'; state: string };
}

const defs = (collectionsData as unknown as { collections: CollectionDef[] })
  .collections;

export function resolveMembers(def: CollectionDef): GiItem[] {
  switch (def.selection.type) {
    case 'manual':
      return def.selection.memberSlugs
        .map((slug) => itemBySlug.get(slug))
        .filter((item): item is GiItem => item !== undefined);
    case 'categories': {
      const cats = def.selection.categories;
      return allItems.filter((item) => cats.includes(item.category));
    }
    case 'multi-state':
      return allItems.filter((item) => item.scope === 'multi-state');
    case 'state': {
      const state = def.selection.state;
      return allItems.filter((item) => item.states.includes(state));
    }
  }
}

export const allCollections = defs.map((def) => ({
  ...def,
  members: resolveMembers(def),
}));

export const collectionBySlug = new Map(
  allCollections.map((c) => [c.slug, c]),
);
