#!/usr/bin/env node
/**
 * Post-build checks over dist/:
 *
 * 1. one generated page per normalized GI record;
 * 2. no root-relative internal URL that bypasses the /gi-atlas-india base
 *    (the classic GitHub Pages breakage);
 * 3. every internal link/asset reference resolves to a file in dist/;
 * 4. required data artifacts exist (search index, downloads, map data).
 *
 * Run: node scripts/check_dist.mjs   (after `npm run build`)
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
const BASE = '/gi-atlas-india';

const errors = [];
const items = JSON.parse(
  readFileSync(join(ROOT, 'data/normalized/gi-items.json'), 'utf8'),
).items;

// ── 1. page counts ─────────────────────────────────────────────────────
function countPages(dir) {
  let n = 0;
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) n += countPages(p);
    else if (entry === 'index.html') n += 1;
  }
  return n;
}
const giPages = countPages(join(DIST, 'gi'));
if (giPages !== items.length) {
  errors.push(
    `GI page count mismatch: ${giPages} pages built for ${items.length} records`,
  );
} else {
  console.log(`✓ ${giPages} GI pages match ${items.length} normalized records`);
}

// ── 2 + 3. link audit ──────────────────────────────────────────────────
function htmlFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) htmlFiles(p, acc);
    else if (entry.endsWith('.html')) acc.push(p);
  }
  return acc;
}

const files = htmlFiles(DIST);
const attrRe = /(?:href|src)="([^"#?]+)[^"]*"/g;
let checked = 0;
const missing = new Set();
const rootRelative = new Set();

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(attrRe)) {
    const url = match[1];
    if (!url.startsWith('/') || url.startsWith('//') || url.startsWith('http'))
      continue;
    checked++;
    if (!url.startsWith(`${BASE}/`) && url !== BASE) {
      rootRelative.add(`${relative(DIST, file)} → ${url}`);
      continue;
    }
    const path = url.slice(BASE.length);
    const target = join(DIST, path);
    const candidates = url.endsWith('/')
      ? [join(target, 'index.html')]
      : [target, join(target, 'index.html'), `${target}.html`];
    if (!candidates.some((c) => existsSync(c))) {
      missing.add(url);
    }
  }
}

if (rootRelative.size) {
  errors.push(
    `${rootRelative.size} internal URL(s) missing the ${BASE} base path:\n  ` +
      [...rootRelative].slice(0, 20).join('\n  '),
  );
} else {
  console.log(`✓ no root-relative internal URLs (checked ${checked})`);
}
if (missing.size) {
  errors.push(
    `${missing.size} internal link(s) do not resolve in dist:\n  ` +
      [...missing].slice(0, 20).join('\n  '),
  );
} else {
  console.log('✓ every internal link resolves to a built file');
}

// ── 4. required artifacts ──────────────────────────────────────────────
for (const artifact of [
  'search-index.json',
  'data/gi-items.json',
  'data/gi-items.csv',
  'data/stats.json',
  'data/data-quality-report.json',
  'maps/india-states.geojson',
  'sitemap-index.xml',
  'robots.txt',
  '404.html',
]) {
  if (!existsSync(join(DIST, artifact))) {
    errors.push(`missing artifact: ${artifact}`);
  }
}
console.log('✓ required data artifacts present (or listed above as errors)');

if (errors.length) {
  console.error('\nDIST CHECK FAILED:');
  for (const e of errors) console.error(`✗ ${e}`);
  process.exit(1);
}
console.log('\nDist check passed.');
