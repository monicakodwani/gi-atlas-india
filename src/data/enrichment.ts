/**
 * Editorial enrichment layer — kept strictly separate from registry data.
 *
 * Profiles live in data/enrichment/profiles/<gi-slug>.json and are written
 * by hand following docs/editorial-guide.md. Nothing here is generated.
 *
 * Display rules:
 * - a profile's text is shown only when editorialStatus is "draft" or
 *   "complete" AND the field has content;
 * - the "Editorial profile" badge appears only for status "complete";
 * - images are shown only when verified AND fully attributed (enforced
 *   again by scripts/validate_data.py).
 */

export interface EnrichmentSource {
  title: string;
  url: string;
  accessed: string;
}

export interface EnrichmentImage {
  src: string;
  creator: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  alt: string;
  verified: boolean;
}

export interface EnrichmentProfile {
  giSlug: string;
  editorialStatus: 'not-started' | 'draft' | 'complete';
  shortSummary: string;
  alternateNames: string[];
  region: string;
  material: string;
  technique: string;
  culturalContext: string;
  productionNotes: string;
  sources: EnrichmentSource[];
  images: EnrichmentImage[];
  lastReviewed: string | null;
  reviewerNotes: string;
}

const modules = import.meta.glob<{ default: EnrichmentProfile }>(
  '../../data/enrichment/profiles/*.json',
  { eager: true },
);

export const profilesBySlug: Map<string, EnrichmentProfile> = new Map(
  Object.values(modules).map((m) => [m.default.giSlug, m.default]),
);

export function profileFor(slug: string): EnrichmentProfile | undefined {
  return profilesBySlug.get(slug);
}

/** True only when a profile exists and is editorially complete. */
export function hasCompleteProfile(slug: string): boolean {
  return profileFor(slug)?.editorialStatus === 'complete';
}

/** True when a profile has any publishable text (draft or complete). */
export function hasPublishableContent(slug: string): boolean {
  const p = profileFor(slug);
  if (!p || p.editorialStatus === 'not-started') return false;
  return Boolean(
    p.shortSummary ||
      p.region ||
      p.material ||
      p.technique ||
      p.culturalContext ||
      p.productionNotes,
  );
}

export function displayableImages(profile: EnrichmentProfile): EnrichmentImage[] {
  return profile.images.filter(
    (img) =>
      img.verified &&
      img.src &&
      img.creator &&
      img.license &&
      img.licenseUrl &&
      img.alt,
  );
}
