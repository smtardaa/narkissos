/**
 * Ürün verisi (statik site).
 *  - Ürün bilgileri: src/data/catalog.mjs
 *  - Fotoğraflar:    public/urunler/{ürün-slug}/  klasörüne konan görseller (dosya adı sırasıyla)
 * Derleme sırasında okunur; yeni ürün/fotoğraf eklemek için dosyaları değiştirip GitHub'a push etmeniz yeterli.
 */
import fs from 'node:fs';
import path from 'node:path';
import { SEED_PRODUCTS } from '../data/catalog.mjs';
import { withDemoPhotos } from './demo';
import { withBase } from './i18n';

export type Category = 'kilif' | 'charm' | 'set';
export type Stock = 'in_stock' | 'low_stock' | 'preorder' | 'out_of_stock';
export interface Color { key: string; tr: string; en: string; hex: string }

export interface Product {
  id: number;
  slug: string;
  category: Category;
  name_tr: string;
  name_en: string;
  description_tr: string;
  description_en: string;
  size: 'A5' | 'A6' | 'Pocket' | null;
  material: string;
  colors: Color[];
  price_try: number;
  price_usd: number;
  images: string[];
  stock: Stock;
  season: 'ilkbahar' | 'yaz' | 'sonbahar' | 'kis' | null;
  theme: 'gok' | 'burc' | 'mevsim' | 'kisisel' | null;
  charm_type: 'kolye' | 'atas' | 'kalem' | 'puskul' | 'harf' | null;
  icon: string | null;
  booklet: 'sudoku' | 'cengel' | 'kelime' | null;
  featured: boolean;
  is_new: boolean;
  published: boolean;
  sort_order: number;
  updated_at?: string;
}

export interface ListOptions { category?: Category; includeUnpublished?: boolean }

const PHOTO_DIR = path.resolve('public', 'urunler');
const PHOTO_EXT = /\.(jpe?g|png|webp|avif)$/i;
const collator = new Intl.Collator('tr', { numeric: true });

/** public/urunler/{slug}/ içindeki fotoğraflar (1.jpg, 2.jpg … sırasıyla). */
function photosOf(slug: string): string[] {
  try {
    return fs.readdirSync(path.join(PHOTO_DIR, slug))
      .filter((f) => PHOTO_EXT.test(f))
      .sort(collator.compare)
      .map((f) => withBase(`/urunler/${slug}/${encodeURIComponent(f)}`));
  } catch {
    return [];
  }
}

function load(): Product[] {
  return (SEED_PRODUCTS as any[])
    .map((p, i) => {
      const listed = (p.images ?? []).map((u: string) => (/^https?:/.test(u) ? u : withBase(u)));
      return { published: true, icon: null, ...p, id: i + 1, images: [...listed, ...photosOf(p.slug)] } as Product;
    })
    .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export async function getProducts(o: ListOptions = {}): Promise<Product[]> {
  const list = load().filter((p) => (!o.category || p.category === o.category) && (o.includeUnpublished || p.published));
  return withDemoPhotos(list);
}

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts({ includeUnpublished: true })).find((p) => p.slug === slug) ?? null;
}
