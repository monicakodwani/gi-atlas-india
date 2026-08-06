import type { APIRoute } from 'astro';
import { allItems } from '../data/registry';
import { hasCompleteProfile } from '../data/enrichment';
import { CATEGORY_LABELS } from '../lib/format';

/**
 * Compact client-side search/filter index consumed by the Explore page.
 * Built from normalized data only — placeholder editorial content is
 * never indexed.
 */
export const GET: APIRoute = () => {
  const docs = allItems.map((item) => ({
    slug: item.slug,
    name: item.name,
    states: item.states,
    category: item.category,
    categoryLabel: CATEGORY_LABELS[item.category] ?? item.category,
    apps: item.applicationNumbers,
    appRaw: item.applicationNumberRaw,
    filed: item.primaryFilingDate,
    years: item.filingDates.map((d) => Number.parseInt(d.slice(0, 4), 10)),
    serial: Number.parseInt(item.serialNumber, 10),
    multi: item.scope === 'multi-state',
    logo: item.isLogoRegistration,
    profile: hasCompleteProfile(item.slug),
  }));
  return new Response(JSON.stringify(docs), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
