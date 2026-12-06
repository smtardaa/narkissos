import type { APIRoute, GetStaticPaths } from 'astro';
import { getProducts, type Product } from '../../lib/db';
import { productArt } from '../../lib/art';

/**
 * Fotoğrafı henüz olmayan ürünler için yedek çizim: /art/{slug}-{renkSırası}.svg
 * Derleme sırasında her ürün ve renk için ayrı bir SVG dosyası üretilir.
 */
export const getStaticPaths = (async () => {
  const all = await getProducts({ includeUnpublished: true });
  return all.flatMap((p) => Array.from({ length: Math.max(1, p.colors.length) }, (_, i) => ({ params: { file: `${p.slug}-${i}.svg` }, props: { p, i, all } })));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const { p, i, all } = props as { p: Product; i: number; all: Product[] };
  const svg = productArt(p, {
    uid: 'a',
    color: p.colors[i]?.hex,
    charmLookup: (s) => all.find((c) => c.slug === s),
    label: p.name_tr,
  }).replace('<svg ', '<svg width="400" height="480" ');
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
