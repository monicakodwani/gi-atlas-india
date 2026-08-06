/**
 * Base-path-aware URL helpers.
 *
 * The site deploys under a repository base path
 * (https://<user>.github.io/gi-atlas-india/), so no internal link or asset
 * reference may be root-relative. Every internal href/src in the codebase
 * goes through these helpers.
 */

/** Base path without a trailing slash, e.g. "/gi-atlas-india". */
export function basePath(): string {
  return import.meta.env.BASE_URL.replace(/\/+$/, '');
}

/**
 * Prefix an internal path with the deploy base.
 * `withBase('/data/gi-items.json')` → `/gi-atlas-india/data/gi-items.json`
 */
export function withBase(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${basePath()}${p}`;
}

/**
 * Internal page link with the base prefix and a guaranteed trailing slash
 * (the site is built with `trailingSlash: 'always'`).
 * `pageUrl('/states/kerala')` → `/gi-atlas-india/states/kerala/`
 */
export function pageUrl(path: string): string {
  let p = withBase(path);
  if (!p.endsWith('/') && !/\.[a-z0-9]+$/i.test(p)) p += '/';
  return p;
}
