import type { APIRoute } from 'astro';
// Always the FULL normalized dataset, even when the site itself is built in
// sample mode — downloads must never silently shrink.
import fullData from '../../../data/normalized/gi-items.json';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(fullData, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
