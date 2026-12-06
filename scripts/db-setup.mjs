/**
 * MySQL kurulumu: tabloları oluşturur ve (tablo boşsa) açılış ürünlerini ekler.
 * Kullanım:  npm run db:setup            → tablo + seed (ürün tablosu boşsa)
 *            npm run db:setup -- --force  → ürünleri silip seed'i yeniden yükler
 * .env içindeki DB_HOST, DB_USER, DB_PASSWORD, DB_NAME kullanılır.
 */
import fs from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { SEED_PRODUCTS } from '../src/data/catalog.mjs';

try { process.loadEnvFile?.('.env'); } catch { /* .env yoksa ortam değişkenleri kullanılır */ }
const { DB_HOST, DB_PORT = 3306, DB_USER, DB_PASSWORD, DB_NAME = 'narkissos' } = process.env;
if (!DB_HOST) { console.error('✖ DB_HOST tanımlı değil (.env).'); process.exit(1); }

const conn = await mysql.createConnection({
  host: DB_HOST, port: Number(DB_PORT), user: DB_USER, password: DB_PASSWORD, database: DB_NAME,
  multipleStatements: true, charset: 'utf8mb4',
});
await conn.query(await fs.readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
console.log('✔ Tablolar hazır');

const force = process.argv.includes('--force');
const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM products');
if (n > 0 && !force) {
  console.log(`• products tablosunda ${n} ürün var, seed atlandı (yeniden yüklemek için --force).`);
} else {
  if (force) await conn.query('TRUNCATE TABLE products');
  const cols = ['slug', 'category', 'name_tr', 'name_en', 'description_tr', 'description_en', 'size', 'material', 'colors',
    'price_try', 'price_usd', 'images', 'stock', 'season', 'theme', 'charm_type', 'icon', 'booklet', 'featured', 'is_new',
    'published', 'sort_order'];
  for (const p of SEED_PRODUCTS) {
    const row = { published: true, icon: null, ...p };
    const values = cols.map((c) =>
      c === 'colors' || c === 'images' ? JSON.stringify(row[c] ?? []) :
      typeof row[c] === 'boolean' ? (row[c] ? 1 : 0) : (row[c] ?? null));
    await conn.query(`INSERT INTO products (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, values);
  }
  console.log(`✔ ${SEED_PRODUCTS.length} ürün eklendi`);
}
await conn.end();
