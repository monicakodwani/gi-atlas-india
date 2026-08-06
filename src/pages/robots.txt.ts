import type { APIRoute } from 'astro';

/** robots.txt generated so the sitemap URL respects the configured site + base. */
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(
    `${import.meta.env.BASE_URL.replace(/\/+$/, '')}/sitemap-index.xml`,
    site,
  ).href;
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
