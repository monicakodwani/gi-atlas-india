/**
 * Base-path-aware URL helpers.
 *
 * The site deploys under a repository base path
 * (https://<user>.github.io/gi-atlas-india/), so no internal link or asset
 * reference may be root-relative. Every internal href/src in the codebase
 * goes through these helpers.
 */

/** Join a deploy base with an internal path. Pure — unit-tested directly. */
export function joinBase(base: string, path: string): string {
  const cleanBase = base.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
}

/** Ensure a trailing slash on page URLs (site builds with trailingSlash: 'always');
 *  paths with a file extension are left untouched. */
export function ensureTrailingSlash(url: string): string {
  if (url.endsWith('/') || /\.[a-z0-9]+$/i.test(url)) return url;
  return `${url}/`;
}

/** Base path without a trailing slash, e.g. "/gi-atlas-india". */
export function basePath(): string {
  return import.meta.env.BASE_URL.replace(/\/+$/, '');
}

/**
 * Prefix an internal path with the deploy base.
 * `withBase('/data/gi-items.json')` → `/gi-atlas-india/data/gi-items.json`
 */
export function withBase(path: string): string {
  return joinBase(import.meta.env.BASE_URL, path);
}

/**
 * Internal page link with the base prefix and a guaranteed trailing slash.
 * `pageUrl('/states/kerala')` → `/gi-atlas-india/states/kerala/`
 */
export function pageUrl(path: string): string {
  return ensureTrailingSlash(withBase(path));
}
