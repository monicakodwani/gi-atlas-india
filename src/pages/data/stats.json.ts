import type { APIRoute } from 'astro';
import stats from '../../../data/normalized/stats.json';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(stats, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
