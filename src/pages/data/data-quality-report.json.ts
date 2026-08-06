import type { APIRoute } from 'astro';
import report from '../../../data/normalized/data-quality-report.json';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(report, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
