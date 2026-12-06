import type { Product } from './db';
import type { Lang } from './i18n';
import { L, productUrl } from './i18n';
import { SEASONS, SIZES, MATERIALS, THEMES, CHARM_TYPES, BOOKLETS, STOCK, CATEGORIES } from '../data/catalog.mjs';

export const env = (k: string): string => (process.env[k] ?? (import.meta.env as Record<string, string | undefined>)[k] ?? '').trim();

export const WHATSAPP = () => env('PUBLIC_WHATSAPP') || '905438840626';
export const INSTAGRAM = () => env('PUBLIC_INSTAGRAM');
export const ETSY = () => env('PUBLIC_ETSY');
export const SHOPIER = () => env('PUBLIC_SHOPIER');

export const pName = (p: Product, lang: Lang) => (lang === 'en' && p.name_en ? p.name_en : p.name_tr);
export const pDesc = (p: Product, lang: Lang) => (lang === 'en' && p.description_en ? p.description_en : p.description_tr);

export const fmtTRY = (n: number) => '₺' + new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(n);
export const fmtUSD = (n: number) => '$' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);

/** USD karşılığı: PUBLIC_USD_RATE girilmişse TL fiyatından hesaplanır, yoksa ürünün kendi USD fiyatı. */
export function usdOf(p: Pick<Product, 'price_try' | 'price_usd'>) {
  const rate = Number(env('PUBLIC_USD_RATE'));
  return rate > 0 ? Math.round(p.price_try / rate) : p.price_usd;
}

export const seasonLabel = (k: string | null, lang: Lang) => (k ? L((SEASONS as any)[k], lang) : '');
export const collectionLabel = (k: string | null, lang: Lang) => (k ? L((SEASONS as any)[k]?.collection, lang) : '');
export const materialLabel = (k: string, lang: Lang) => L((MATERIALS as any)[k], lang) || k;
export const themeLabel = (k: string | null, lang: Lang) => (k ? L((THEMES as any)[k], lang) : '');
export const typeLabel = (k: string | null, lang: Lang) => (k ? L((CHARM_TYPES as any)[k], lang) : '');
export const bookletLabel = (k: string | null, lang: Lang) => (k ? L((BOOKLETS as any)[k], lang) : '');
export const stockLabel = (k: string, lang: Lang) => L((STOCK as any)[k], lang);
export const categoryLabel = (k: string, lang: Lang, one = false) => L(one ? (CATEGORIES as any)[k]?.one : (CATEGORIES as any)[k], lang);
export const sizeCm = (k: string | null) => (k ? (SIZES as any)[k]?.cm ?? '' : '');

/** WhatsApp bağlantısı – ürün adı mesaja otomatik eklenir. */
export function waLink(text: string) {
  return `https://wa.me/${WHATSAPP()}?text=${encodeURIComponent(text)}`;
}

/** "Bu kılıfa yakışan charm'lar": aynı mevsim → mevsim teması → öne çıkanlar. */
export function matchingCharms(cover: Product, charms: Product[], n = 8) {
  const score = (c: Product) =>
    (cover.season && c.season === cover.season ? 10 : 0) +
    (c.theme === 'gok' ? 3 : 0) + (c.featured ? 2 : 0) + (c.is_new ? 1 : 0) +
    (c.stock === 'out_of_stock' ? -20 : 0);
  return [...charms].sort((a, b) => score(b) - score(a)).slice(0, n);
}

/** Charm için uyumlu kılıflar: aynı mevsimin kılıfları önce. */
export function matchingCovers(charm: Product, covers: Product[], n = 4) {
  const score = (c: Product) => (charm.season && c.season === charm.season ? 10 : 0) + (c.featured ? 2 : 0) + (c.size === 'A5' ? 1 : 0);
  return [...covers].sort((a, b) => score(b) - score(a)).slice(0, n);
}

/** Tarayıcıya gönderilen hafif ürün özeti (filtre, favori, kombin). */
export function toClient(p: Product, lang: Lang) {
  return {
    id: p.id,
    slug: p.slug,
    url: productUrl(p.slug, lang),
    category: p.category,
    name: pName(p, lang),
    size: p.size,
    material: p.material,
    colors: p.colors.map((c) => ({ key: c.key, name: lang === 'en' ? c.en : c.tr, hex: c.hex })),
    try: p.price_try,
    usd: usdOf(p),
    image: p.images[0] || null,
    photos: p.colors.map((_, i) => colorPhoto(p, i) || null),
    stock: p.stock,
    season: p.season,
    theme: p.theme,
    charm_type: p.charm_type,
    icon: p.icon,
    booklet: p.booklet,
    is_new: p.is_new,
  };
}
export type ClientProduct = ReturnType<typeof toClient>;

/** Ürünün belirli bir renge ait fotoğrafı (fotoğraflar renk sırasıyla yüklendiyse), yoksa ilk fotoğraf. */
export function colorPhoto(p: Pick<Product, 'images' | 'colors' | 'category'>, colorIndex = 0): string | undefined {
  if (!p.images.length) return undefined;
  const matched = p.category !== 'charm' && p.colors.length > 1 && p.images.length >= p.colors.length;
  return matched ? p.images[colorIndex] ?? p.images[0] : p.images[0];
}
