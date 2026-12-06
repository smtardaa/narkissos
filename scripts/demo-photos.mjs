/**
 * YALNIZCA YEREL DEMO: Gerçek ürün fotoğrafları gelene kadar tasarımı görmek için
 * referans markanın (Louise Carmen) mağaza görsellerini demo-photos/ klasörüne indirir.
 *
 *  - demo-photos/ git'e girmez (.gitignore).
 *  - Görseller sadece `npm run dev` + DEMO_PHOTOS=1 iken gösterilir;
 *    üretim derlemesinde (npm run build) hiçbir zaman kullanılmaz.
 *  - Canlıya çıkmadan önce kendi fotoğraflarınızı admin panelden yükleyin.
 *
 * Kullanım:  npm run demo:photos
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const BASE = 'https://louisecarmen.com/en/products';
const OUT = path.resolve('demo-photos');

// Narkissos renk anahtarı → Pocket fotoğrafındaki renk
const COLOR_MAP = {
  nergis: 'SAFRAN', adacayi: 'PRIMAVERA', pudra: 'FUSCHIA', krem: 'NATUREL',
  deniz: 'AZUL', kum: 'NATUREL', mercan: 'ORANGE', zeytin: 'MILITAIRE',
  taba: 'WHISKY', bordo: 'PRUNE', hardal: 'SAFRAN', kahve: 'CAMARGUE',
  gece: 'NAVY', antrasit: 'NOIR', orman: 'VERT_LONDON', tas: 'TURQUOISE',
};
// Boyuta göre ek (ikinci) fotoğraf
const SIZE_EXTRA = {
  A5: ['roadbook-cuir-heritage', /ROADBOOK_SAFRAN-2000px/],
  A6: ['capsule-honore', /HONORE_TURQUOISE-2000px/],
  Pocket: ['pocket-cuir-heritage', /pocket_heritage\.jpg/],
};
const CHARM_FILES = [
  /\/219_/, /\/220_/, /\/221_/, /\/284_/, /\/286_/, /\/288_/, /\/290_/, /\/291_/, /\/292_/,
  /perla_lacrima_petitcauri-4/, /perla_lacrima-1_/, /perlaoculus_prune-1/, /perla_lacrima_petit_cauri-1_/,
  /orga_perla_shiva/, /perlashiva_black/, /perlaturquoise_naturel/, /perlaturquoise_prune/, /perla-2\.png/,
  /perla_lacrima_petitcauri-3/, /petit_perla_cauri_macro_orange/,
];

const products = new Map();
async function product(handle) {
  if (!products.has(handle)) {
    const res = await fetch(`${BASE}/${handle}.json`);
    if (!res.ok) throw new Error(`${handle}: HTTP ${res.status}`);
    products.set(handle, (await res.json()).product);
  }
  return products.get(handle);
}
async function save(src, name) {
  const file = `${name}.webp`;
  const dest = path.join(OUT, file);
  try { await fs.access(dest); return file; } catch { /* indir */ }
  const url = src.split('?')[0] + '?width=1200';
  const res = await fetch(url);
  const type = res.headers.get('content-type') || '';
  if (!res.ok || !type.startsWith('image/')) throw new Error(`${name}: ${res.status} ${type}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await sharp(buf).flatten({ background: '#ffffff' }).resize({ width: 1000, height: 1200, fit: 'contain', background: '#ffffff' }).webp({ quality: 82 }).toFile(dest);
  console.log('  ✔', file);
  return file;
}

await fs.mkdir(OUT, { recursive: true });
const manifest = { note: 'Yalnızca yerel demo. Yayında kullanılmaz.', colors: {}, sizeExtra: {}, charms: [] };

console.log('Kılıf renkleri…');
const pocket = await product('pocket-cuir-heritage');
for (const [key, token] of Object.entries(COLOR_MAP)) {
  const img = pocket.images.find((i) => new RegExp(`POCKET_${token}-2000px`).test(i.src));
  if (img) manifest.colors[key] = await save(img.src, `cover-${token.toLowerCase()}`);
}
console.log('Boyut fotoğrafları…');
for (const [size, [handle, re]] of Object.entries(SIZE_EXTRA)) {
  const img = (await product(handle)).images.find((i) => re.test(i.src));
  if (img) manifest.sizeExtra[size] = await save(img.src, `size-${size.toLowerCase()}`);
}
console.log('Charm’lar…');
const jewels = await product('collection-de-bijoux-louise-carmen');
for (const [i, re] of CHARM_FILES.entries()) {
  const img = jewels.images.find((x) => re.test(x.src));
  if (img) manifest.charms.push(await save(img.src, `charm-${String(i + 1).padStart(2, '0')}`));
}

await fs.writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`\n✔ ${Object.keys(manifest.colors).length} renk, ${Object.keys(manifest.sizeExtra).length} boyut, ${manifest.charms.length} charm görseli hazır.`);
console.log('  .env içine DEMO_PHOTOS=1 ekleyip `npm run dev` ile açın.');
