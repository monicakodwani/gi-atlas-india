/**
 * Slug utilities. The Python pipeline is the source of truth for the slugs
 * stored in the dataset; this TS mirror exists for tests and for slugifying
 * ad-hoc values (e.g. state names) consistently at build time.
 * Keep the rules in sync with scripts/normalize_data.py.
 */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip diacritics
    .toLowerCase()
    .replace(/['’‘]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
