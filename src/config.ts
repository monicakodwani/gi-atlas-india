/**
 * Central site configuration.
 *
 * ── EDIT THIS FILE WHEN PUBLISHING ─────────────────────────────────────
 * Set GITHUB_USERNAME to your GitHub username before deploying.
 * astro.config.mjs imports these values to derive the site URL and base
 * path, so this is the only place you need to change.
 * In GitHub Actions the values are derived automatically from the
 * repository, so a fork works without edits.
 */

export const GITHUB_USERNAME = 'monicakodwani';
export const REPO_NAME = 'gi-atlas-india';

/** Resolved at build time; CI wins over the constants above. */
export const githubOwner =
  process.env.GITHUB_REPOSITORY_OWNER || GITHUB_USERNAME;
export const repoName =
  process.env.GITHUB_REPOSITORY?.split('/')[1] || REPO_NAME;

export const SITE_URL = `https://${githubOwner.toLowerCase()}.github.io`;
export const BASE_PATH = `/${repoName}`;

export const GITHUB_REPO_URL = `https://github.com/${githubOwner}/${repoName}`;

export const SITE_TITLE = 'GI Atlas of India';
export const SITE_SUBTITLE =
  "An independent atlas of India's registered Geographical Indications";

/** Registry snapshot the whole site is built from. */
export const SNAPSHOT_DATE = '2025-12-31';
export const SNAPSHOT_LABEL = 'December 31, 2025';
export const SOURCE_TITLE =
  'Details of GI Applications Registered as on December 31, 2025';
export const SOURCE_PAGE_URL =
  'https://ipindia.gov.in/geographical-indications-track-application-list-of-registered-geographical-indications-and-authorised-users-part-a-register-list-of-registered-gi-of-india';

export const DISCLAIMER =
  'GI Atlas of India is an independent educational project and is not affiliated with or endorsed by the Geographical Indications Registry, IP India, or the Government of India. Registration details are derived from official GI Registry publications and are presented for public exploration. Official records should be consulted for legal, regulatory, or commercial use. Editorial descriptions, photographs, and external links are sourced and credited separately.';
