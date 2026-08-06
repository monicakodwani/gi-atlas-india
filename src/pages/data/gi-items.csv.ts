import type { APIRoute } from 'astro';
import csv from '../../../data/normalized/gi-items.csv?raw';

export const GET: APIRoute = () =>
  new Response(csv, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
