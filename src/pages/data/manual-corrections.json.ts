import type { APIRoute } from 'astro';
import corrections from '../../../data/corrections/manual-corrections.json';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(corrections, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
