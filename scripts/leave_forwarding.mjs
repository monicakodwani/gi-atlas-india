#!/usr/bin/env node
/**
 * The atlas now lives at https://atpause.org/atlases/gi-india/atlas/
 * This turns every built page in dist/ into a note that sends people to the
 * same page there, and removes everything else, so that old links to
 * monicakodwani.com/gi-atlas-india/ keep working.
 *
 * Run by the deploy workflow, after the build.
 */

import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const OLD = '/gi-atlas-india/';
const NEW = 'https://atpause.org/atlases/gi-india/atlas/';

const pages = readdirSync(DIST, { recursive: true })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => f.endsWith('index.html'))
  .map((f) => f.slice(0, -'index.html'.length));
if (!pages.includes('')) throw new Error('dist/ has no front page');

const note = (to, script) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>This atlas has moved</title>
<link rel="canonical" href="${to}">
<script>${script}</script>
<noscript><meta http-equiv="refresh" content="0; url=${to}"></noscript>
</head>
<body><p>This page has moved to <a href="${to}">${to}</a>.</p></body>
</html>
`;

for (const f of readdirSync(DIST)) {
  if (!pages.some((p) => p.startsWith(f + '/')))
    rmSync(join(DIST, f), { recursive: true });
}
for (const f of readdirSync(DIST, { recursive: true, withFileTypes: true })) {
  if (f.isFile()) rmSync(join(f.parentPath, f.name));
}
for (const p of pages) {
  const to = NEW + p;
  writeFileSync(
    join(DIST, p, 'index.html'),
    note(to, `location.replace('${to}' + location.search + location.hash)`),
  );
}
// Any other old address, such as a download, goes to the same place on PAUSE.
writeFileSync(
  join(DIST, '404.html'),
  note(
    NEW,
    `location.replace('${NEW}' + (location.pathname.startsWith('${OLD}') ? location.pathname.slice(${OLD.length}) : '') + location.search + location.hash)`,
  ),
);
console.log(`${pages.length} pages now lead to ${NEW}`);
