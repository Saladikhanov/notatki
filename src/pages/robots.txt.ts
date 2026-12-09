import type { APIRoute } from 'astro';
import { buildRobots } from '../lib/seo/sitemap.ts';

// Allow crawling and name the sitemap. The domain comes from the one site-address setting.
export const GET: APIRoute = ({ site }) =>
  new Response(buildRobots(new URL('/sitemap.xml', site).href), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
