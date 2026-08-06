import { describe, expect, it } from 'vitest';
import {
  allItems,
  itemBySlug,
  relatedItems,
  pipelineStats,
} from '../../src/data/registry';
import {
  countByState,
  countByCategory,
  filingYearRange,
  multiStateItems,
} from '../../src/lib/counts';
import { allCollections } from '../../src/data/collections';

describe('normalized dataset integrity', () => {
  it('has one record per registry row', () => {
    expect(allItems.length).toBe(pipelineStats.totalItems);
  });

  it('has unique slugs and ids', () => {
    expect(new Set(allItems.map((i) => i.slug)).size).toBe(allItems.length);
    expect(new Set(allItems.map((i) => i.id)).size).toBe(allItems.length);
  });

  it('preserves raw values on every record', () => {
    for (const item of allItems) {
      expect(item.nameRaw.length).toBeGreaterThan(0);
      expect(item.applicationNumberRaw.length).toBeGreaterThan(0);
      expect(item.stateRaw.length).toBeGreaterThan(0);
      expect(item.categoryRaw.length).toBeGreaterThan(0);
    }
  });

  it('keeps application numbers as strings', () => {
    for (const item of allItems)
      for (const n of item.applicationNumbers) expect(typeof n).toBe('string');
  });
});

describe('counting functions agree with the pipeline stats (reusable count function)', () => {
  it('state counts are identical to stats.json', () => {
    const counts = countByState(allItems);
    for (const s of pipelineStats.states) {
      expect(counts.get(s.name), s.name).toBe(s.count);
    }
    expect(counts.size).toBe(pipelineStats.states.length);
  });

  it('category counts are identical to stats.json', () => {
    const counts = countByCategory(allItems);
    for (const c of pipelineStats.categories) {
      expect(counts.get(c.slug), c.slug).toBe(c.count);
    }
  });

  it('filing year range matches', () => {
    const range = filingYearRange(allItems);
    expect(range?.min).toBe(pipelineStats.earliestFilingYear);
    expect(range?.max).toBe(pipelineStats.latestFilingYear);
  });

  it('multi-state detection matches', () => {
    expect(multiStateItems(allItems).length).toBe(
      pipelineStats.multiStateItems,
    );
  });
});

describe('logo registrations', () => {
  it('detects the documented logo entries', () => {
    const logos = allItems.filter((i) => i.isLogoRegistration);
    expect(logos.length).toBe(pipelineStats.logoRegistrations);
    expect(itemBySlug.get('kota-doria-logo')?.isLogoRegistration).toBe(true);
    expect(itemBySlug.get('kota-doria')?.isLogoRegistration).toBe(false);
  });

  it('links a logo entry to its base without merging', () => {
    const logo = itemBySlug.get('kota-doria-logo')!;
    expect(logo.possibleBaseEntrySlug).toBe('kota-doria');
    // Still a separate record with its own application number.
    expect(logo.applicationNumbers).not.toEqual(
      itemBySlug.get('kota-doria')!.applicationNumbers,
    );
  });
});

describe('multi-state parsing', () => {
  it('parses Basmati across seven states', () => {
    const basmati = itemBySlug.get('basmati')!;
    expect(basmati.scope).toBe('multi-state');
    expect(basmati.states).toHaveLength(7);
    expect(basmati.states).toContain('Uttarakhand'); // typo in source fixed
    expect(basmati.states).toContain('Jammu and Kashmir');
  });
});

describe('related entries', () => {
  it('returns up to six related items, never itself', () => {
    const item = itemBySlug.get('chanderi-sarees')!;
    const related = relatedItems(item);
    expect(related.length).toBeGreaterThan(0);
    expect(related.length).toBeLessThanOrEqual(6);
    expect(related.map((r) => r.slug)).not.toContain(item.slug);
  });
});

describe('collections', () => {
  it('every manual member slug resolves to a real record', () => {
    for (const coll of allCollections) {
      if (coll.selection.type === 'manual') {
        expect(coll.members.length, coll.slug).toBe(
          coll.selection.memberSlugs.length,
        );
      }
      expect(coll.members.length, coll.slug).toBeGreaterThan(0);
    }
  });

  it('rule-based collections match direct queries', () => {
    const shared = allCollections.find(
      (c) => c.slug === 'shared-across-states',
    )!;
    expect(shared.members.length).toBe(pipelineStats.multiStateItems);
    const mp = allCollections.find((c) => c.slug === 'made-in-madhya-pradesh')!;
    expect(mp.members.length).toBe(
      allItems.filter((i) => i.states.includes('Madhya Pradesh')).length,
    );
  });
});
