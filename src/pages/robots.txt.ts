import type { APIRoute } from 'astro';
import { withBase } from '../lib/i18n';
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: ${withBase('/arama')}\nDisallow: ${withBase('/en/search')}\n\nSitemap: ${new URL(withBase('/sitemap.xml'), site).href}\n`, { headers: { 'Content-Type': 'text/plain' } });
