/** Admin ürün formunu ayrıştırma, doğrulama ve fotoğraf kaydetme. */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Product, ProductInput } from './db';
import { slugify } from '../data/catalog.mjs';

const pick = <T extends string>(v: FormDataEntryValue | null, allowed: readonly T[]): T | null =>
  allowed.includes(String(v) as T) ? (String(v) as T) : null;
const str = (v: FormDataEntryValue | null, max = 5000) => String(v ?? '').trim().slice(0, max);
const num = (v: FormDataEntryValue | null) => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };

const MAX_FILE = 12 * 1024 * 1024;

async function saveImage(file: File, slug: string): Promise<string> {
  const dir = path.resolve(process.cwd(), 'uploads');
  await fs.mkdir(dir, { recursive: true });
  const base = `${slug}-${crypto.randomBytes(4).toString('hex')}`;
  const buf = Buffer.from(await file.arrayBuffer());
  try {
    // sharp ile 1600px'e küçült + WebP'ye çevir (Lighthouse için)
    const sharp = (await import('sharp')).default;
    const out = await sharp(buf).rotate().resize({ width: 1600, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    await fs.writeFile(path.join(dir, `${base}.webp`), out);
    return `/uploads/${base}.webp`;
  } catch {
    const ext = (path.extname(file.name) || '.jpg').toLowerCase().replace(/[^.a-z]/g, '');
    await fs.writeFile(path.join(dir, base + ext), buf);
    return `/uploads/${base}${ext}`;
  }
}

export async function deleteImageFile(url: string) {
  if (!url.startsWith('/uploads/')) return;
  const dir = path.resolve(process.cwd(), 'uploads');
  const f = path.resolve(dir, url.slice('/uploads/'.length));
  if (f.startsWith(dir + path.sep)) await fs.unlink(f).catch(() => {});
}

export async function parseProductForm(fd: FormData, existing?: Product | null): Promise<{ data?: ProductInput; errors: string[]; removed: string[] }> {
  const errors: string[] = [];
  const category = pick(fd.get('category'), ['kilif', 'charm', 'set'] as const);
  const name_tr = str(fd.get('name_tr'), 200);
  if (!category) errors.push('Kategori seçin.');
  if (!name_tr) errors.push('Türkçe ürün adı zorunlu.');
  const slug = slugify(str(fd.get('slug'), 160) || name_tr);
  if (!slug) errors.push('Geçerli bir URL (slug) gerekli.');

  // Renkler
  const ctr = fd.getAll('color_tr').map((v) => str(v, 60));
  const cen = fd.getAll('color_en').map((v) => str(v, 60));
  const chex = fd.getAll('color_hex').map((v) => str(v, 7));
  const colors = ctr
    .map((tr, i) => ({ key: slugify(tr) || `renk-${i + 1}`, tr, en: cen[i] || tr, hex: /^#[0-9a-f]{6}$/i.test(chex[i]) ? chex[i] : '#0F4A2F' }))
    .filter((c) => c.tr);

  // Görseller: mevcut (sıralı, silinenler hariç) + yeni yüklenenler
  const keep = fd.getAll('image_keep').map(String);
  const order = fd.getAll('image_order').map((v) => Number(v) || 0);
  const current = existing?.images ?? [];
  const removed = current.filter((u) => !keep.includes(u));
  let images = current
    .map((u, i) => ({ u, o: order[i] ?? i }))
    .filter((x) => keep.includes(x.u))
    .sort((a, b) => a.o - b.o)
    .map((x) => x.u);

  const files = fd.getAll('images_new').filter((f): f is File => f instanceof File && f.size > 0);
  for (const f of files) {
    if (!f.type.startsWith('image/')) { errors.push(`${f.name}: görsel dosyası değil.`); continue; }
    if (f.size > MAX_FILE) { errors.push(`${f.name}: 12 MB sınırını aşıyor.`); continue; }
  }
  if (errors.length) return { errors, removed: [] };
  for (const f of files) images.push(await saveImage(f, slug));

  const isCoverLike = category === 'kilif' || category === 'set';
  return {
    errors,
    removed,
    data: {
      slug,
      category: category!,
      name_tr,
      name_en: str(fd.get('name_en'), 200),
      description_tr: str(fd.get('description_tr')),
      description_en: str(fd.get('description_en')),
      size: isCoverLike ? pick(fd.get('size'), ['A5', 'A6', 'Pocket'] as const) : null,
      material: str(fd.get('material'), 40) || 'hakiki-deri',
      colors,
      price_try: num(fd.get('price_try')),
      price_usd: num(fd.get('price_usd')),
      images,
      stock: pick(fd.get('stock'), ['in_stock', 'low_stock', 'preorder', 'out_of_stock'] as const) ?? 'in_stock',
      season: pick(fd.get('season'), ['ilkbahar', 'yaz', 'sonbahar', 'kis'] as const),
      theme: pick(fd.get('theme'), ['gok', 'burc', 'mevsim', 'kisisel'] as const),
      charm_type: category === 'charm' ? pick(fd.get('charm_type'), ['kolye', 'atas', 'kalem', 'puskul', 'harf'] as const) : null,
      icon: str(fd.get(category === 'set' ? 'set_charm' : 'icon'), 160) || null,
      booklet: category === 'set' ? pick(fd.get('booklet'), ['sudoku', 'cengel', 'kelime'] as const) : null,
      featured: fd.get('featured') === 'on',
      is_new: fd.get('is_new') === 'on',
      published: fd.get('published') === 'on',
      sort_order: Math.round(num(fd.get('sort_order'))),
    },
  };
}
