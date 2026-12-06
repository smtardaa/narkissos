import type { APIRoute } from 'astro';
import { getProducts } from '../lib/db';
import { ROUTES, productUrl } from '../lib/i18n';

const SKIP = new Set(['product', 'search', 'favorites']);

export const GET: APIRoute = async ({ site }) => {
  const products = await getProducts();
  const abs = (p: string) => new URL(p, site).href;
  const entry = (tr: string, en: string, lastmod?: string, priority = '0.7') => [tr, en].map((loc) => `
  <url><loc>${abs(loc)}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ''}<priority>${priority}</priority>
    <xhtml:link rel="alternate" hreflang="tr" href="${abs(tr)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs(en)}"/></url>`).join('');
  const pages = Object.entries(ROUTES).filter(([k]) => !SKIP.has(k)).map(([k, r]) => entry(r.tr, r.en, undefined, k === 'home' ? '1.0' : '0.6')).join('');
  const prods = products.map((p) => entry(productUrl(p.slug, 'tr'), productUrl(p.slug, 'en'), p.updated_at, p.category === 'set' ? '0.6' : '0.8')).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${pages}${prods}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
};
