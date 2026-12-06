/**
 * public/urunler/ altındaki büyük fotoğrafları web için küçültür:
 *  - en uzun kenar 1200 px, WebP (kalite 82), EXIF yönü düzeltilir
 *  - orijinal .jpg/.png dosyası, aynı adlı .webp oluşturulduktan sonra silinir
 * Kullanım: npm run photos
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve('public', 'urunler');
let n = 0;
for (const dir of await fs.readdir(ROOT, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const folder = path.join(ROOT, dir.name);
  for (const f of await fs.readdir(folder)) {
    if (!/\.(jpe?g|png)$/i.test(f)) continue;
    const src = path.join(folder, f);
    const dest = path.join(folder, f.replace(/\.(jpe?g|png)$/i, '.webp'));
    await sharp(src).rotate().resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(dest);
    await fs.unlink(src);
    console.log('  ✔', path.relative(ROOT, dest));
    n++;
  }
}
console.log(n ? `\n✔ ${n} fotoğraf optimize edildi.` : 'Optimize edilecek .jpg/.png bulunamadı.');
