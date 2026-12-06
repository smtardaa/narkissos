/**
 * YALNIZCA YEREL DEMO fotoğrafları (bkz. scripts/demo-photos.mjs).
 * Koşullar: geliştirme modu (npm run dev) + DEMO_PHOTOS=1 + demo-photos/manifest.json.
 * Üretim derlemesinde import.meta.env.DEV false olduğu için bu kod hiçbir şey yapmaz.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Product } from './db';
import { withBase } from './i18n';

interface Manifest { colors: Record<string, string>; sizeExtra: Record<string, string>; charms: string[] }

const enabled = () =>
  import.meta.env.DEV && (process.env.DEMO_PHOTOS ?? (import.meta.env as Record<string, string | undefined>).DEMO_PHOTOS) === '1';

let cache: Manifest | null | undefined;
function manifest(): Manifest | null {
  if (cache !== undefined) return cache;
  try { cache = JSON.parse(fs.readFileSync(path.resolve('demo-photos', 'manifest.json'), 'utf8')); }
  catch { cache = null; }
  return cache;
}

export const demoFiles = () => (demoActive() ? fs.readdirSync(path.resolve('demo-photos')).filter((f) => f.endsWith('.webp')) : []);

export const demoActive = () => enabled() && !!manifest();

/** Gerçek fotoğrafı olmayan ürünlere demo görselleri ekler (kopya döndürür). */
export function withDemoPhotos<T extends Product>(list: T[]): T[] {
  if (!demoActive()) return list;
  const m = manifest()!;
  const charmOrder = list.filter((p) => p.category === 'charm').map((p) => p.id);
  return list.map((p) => {
    if (p.images.length) return p;
    const u = (f?: string) => (f ? [withBase(`/demo-photos/${f}`)] : []);
    let images: string[] = [];
    if (p.category === 'charm') {
      const i = charmOrder.indexOf(p.id);
      images = u(m.charms[i % m.charms.length]);
    } else {
      // Kılıf & set: ilk fotoğraflar renk sırasıyla, ardından boyut fotoğrafı
      images = [...p.colors.flatMap((c) => u(m.colors[c.key])), ...u(m.sizeExtra[p.size ?? 'A5'])];
    }
    return { ...p, images };
  });
}
