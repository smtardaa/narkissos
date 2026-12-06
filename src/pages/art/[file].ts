import type { APIRoute } from 'astro';
import { getProducts } from '../../lib/db';
import { productArt } from '../../lib/art';

/**
 * Ürün çizimini ayrı, önbelleğe alınabilir bir SVG dosyası olarak sunar.
 * /art/{slug}-{renkSırası}.svg   (ör. /art/nergis-a5-deri-ajanda-kilifi-2.svg)
 * HTML'i hafif tutar ve görsellerin lazy-load edilmesini sağlar.
 */
export const GET: APIRoute = async ({ params }) => {
  const m = /^(.+)-(\d+)\.svg$/.exec(params.file ?? '');
  if (!m) return new Response('Not found', { status: 404 });
  const [, slug, idx] = m;
  const all = await getProducts({ includeUnpublished: true });
  const p = all.find((x) => x.slug === slug);
  if (!p) return new Response('Not found', { status: 404 });
  const svg = productArt(p, {
    uid: 'a',
    color: p.colors[Number(idx)]?.hex,
    charmLookup: (s) => all.find((c) => c.slug === s),
    label: p.name_tr,
  }).replace('<svg ', '<svg width="400" height="480" ');
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
};
