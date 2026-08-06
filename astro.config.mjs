// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

import { SITE_URL, BASE_PATH } from './src/config.ts';

// Configured for GitHub Pages project hosting at
//   https://<username>.github.io/gi-atlas-india/
// Set your username in src/config.ts (CI derives it automatically).
export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  integrations: [react(), sitemap()],

  vite: {
    plugins: [tailwindcss()],
  },
});
