/**
 * Veri katmanı.
 *  - DB_HOST tanımlıysa MySQL (mysql2) kullanılır  → canlı ortam (Hostinger).
 *  - Tanımlı değilse data/db.json dosyası kullanılır → yerel geliştirme, kurulum gerektirmez.
 * İki sürücü de aynı arayüzü sunar; sayfalar hangisinin çalıştığını bilmez.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { SEED_PRODUCTS } from '../data/catalog.mjs';
import { withDemoPhotos } from './demo';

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
  created_at: string;
  updated_at: string;
}

export type ProductInput = Omit<Product, 'id' | 'created_at' | 'updated_at'>;

export interface Message {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  product: string | null;
  message: string;
  lang: string;
  is_read: boolean;
  created_at: string;
}
export type MessageInput = Omit<Message, 'id' | 'is_read' | 'created_at'>;

export interface ListOptions { category?: Category; includeUnpublished?: boolean }

interface Driver {
  listProducts(o?: ListOptions): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | null>;
  getProductById(id: number): Promise<Product | null>;
  createProduct(p: ProductInput): Promise<number>;
  updateProduct(id: number, p: ProductInput): Promise<void>;
  deleteProduct(id: number): Promise<void>;
  listMessages(): Promise<Message[]>;
  createMessage(m: MessageInput): Promise<void>;
  setMessageRead(id: number, read: boolean): Promise<void>;
  deleteMessage(id: number): Promise<void>;
}

const env = (k: string) => process.env[k] ?? (import.meta.env as Record<string, string | undefined>)[k];

const sortProducts = (a: Product, b: Product) => a.sort_order - b.sort_order || a.id - b.id;

/* ───────────────────────── MySQL ───────────────────────── */

const JSON_COLS = ['colors', 'images'] as const;
const BOOL_COLS = ['featured', 'is_new', 'published'] as const;
const WRITE_COLS = [
  'slug', 'category', 'name_tr', 'name_en', 'description_tr', 'description_en', 'size', 'material',
  'colors', 'price_try', 'price_usd', 'images', 'stock', 'season', 'theme', 'charm_type', 'icon',
  'booklet', 'featured', 'is_new', 'published', 'sort_order',
] as const;

function rowToProduct(r: any): Product {
  const p: any = { ...r };
  for (const c of JSON_COLS) p[c] = typeof r[c] === 'string' ? JSON.parse(r[c]) : (r[c] ?? []);
  for (const c of BOOL_COLS) p[c] = !!r[c];
  p.price_try = Number(r.price_try);
  p.price_usd = Number(r.price_usd);
  p.created_at = new Date(r.created_at).toISOString();
  p.updated_at = new Date(r.updated_at).toISOString();
  return p as Product;
}

function productValues(p: ProductInput) {
  return WRITE_COLS.map((c) => {
    const v = (p as any)[c];
    if ((JSON_COLS as readonly string[]).includes(c)) return JSON.stringify(v ?? []);
    if ((BOOL_COLS as readonly string[]).includes(c)) return v ? 1 : 0;
    return v === undefined ? null : v;
  });
}

async function mysqlDriver(): Promise<Driver> {
  const mysql = await import('mysql2/promise');
  const pool = mysql.createPool({
    host: env('DB_HOST'),
    port: Number(env('DB_PORT') || 3306),
    user: env('DB_USER'),
    password: env('DB_PASSWORD'),
    database: env('DB_NAME') || 'narkissos',
    charset: 'utf8mb4',
    connectionLimit: 5,
    waitForConnections: true,
  });
  const q = async <T = any>(sql: string, params: any[] = []) => (await pool.query(sql, params))[0] as T;

  return {
    async listProducts(o = {}) {
      const where: string[] = [];
      const params: any[] = [];
      if (o.category) { where.push('category = ?'); params.push(o.category); }
      if (!o.includeUnpublished) where.push('published = 1');
      const rows = await q<any[]>(`SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY sort_order, id`, params);
      return rows.map(rowToProduct);
    },
    async getProduct(slug) {
      const rows = await q<any[]>('SELECT * FROM products WHERE slug = ? LIMIT 1', [slug]);
      return rows[0] ? rowToProduct(rows[0]) : null;
    },
    async getProductById(id) {
      const rows = await q<any[]>('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
      return rows[0] ? rowToProduct(rows[0]) : null;
    },
    async createProduct(p) {
      const res = await q<any>(`INSERT INTO products (${WRITE_COLS.join(',')}) VALUES (${WRITE_COLS.map(() => '?').join(',')})`, productValues(p));
      return res.insertId as number;
    },
    async updateProduct(id, p) {
      await q(`UPDATE products SET ${WRITE_COLS.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`, [...productValues(p), id]);
    },
    async deleteProduct(id) { await q('DELETE FROM products WHERE id = ?', [id]); },
    async listMessages() {
      const rows = await q<any[]>('SELECT * FROM messages ORDER BY created_at DESC LIMIT 500');
      return rows.map((r) => ({ ...r, is_read: !!r.is_read, created_at: new Date(r.created_at).toISOString() }));
    },
    async createMessage(m) {
      await q('INSERT INTO messages (name, email, phone, product, message, lang) VALUES (?,?,?,?,?,?)', [m.name, m.email, m.phone, m.product, m.message, m.lang]);
    },
    async setMessageRead(id, read) { await q('UPDATE messages SET is_read = ? WHERE id = ?', [read ? 1 : 0, id]); },
    async deleteMessage(id) { await q('DELETE FROM messages WHERE id = ?', [id]); },
  };
}

/* ───────────────────────── JSON (yerel) ───────────────────────── */

interface JsonData { products: Product[]; messages: Message[]; seq: { product: number; message: number } }

function jsonDriver(): Driver {
  const file = path.resolve(process.cwd(), 'data', 'db.json');
  let cache: JsonData | null = null;
  let writing = Promise.resolve();

  async function load(): Promise<JsonData> {
    if (cache) return cache;
    try {
      cache = JSON.parse(await fs.readFile(file, 'utf8')) as JsonData;
    } catch {
      const now = new Date().toISOString();
      const products = (SEED_PRODUCTS as any[]).map((p, i) => ({ published: true, icon: null, ...p, id: i + 1, created_at: now, updated_at: now })) as Product[];
      cache = { products, messages: [], seq: { product: products.length, message: 0 } };
      await save();
    }
    return cache!;
  }
  function save() {
    writing = writing.then(async () => {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, JSON.stringify(cache, null, 2), 'utf8');
    });
    return writing;
  }

  return {
    async listProducts(o = {}) {
      const d = await load();
      return d.products
        .filter((p) => (!o.category || p.category === o.category) && (o.includeUnpublished || p.published))
        .sort(sortProducts)
        .map((p) => structuredClone(p));
    },
    async getProduct(slug) { const p = (await load()).products.find((x) => x.slug === slug); return p ? structuredClone(p) : null; },
    async getProductById(id) { const p = (await load()).products.find((x) => x.id === id); return p ? structuredClone(p) : null; },
    async createProduct(p) {
      const d = await load();
      if (d.products.some((x) => x.slug === p.slug)) throw new Error('DUPLICATE_SLUG');
      const now = new Date().toISOString();
      const id = ++d.seq.product;
      d.products.push({ ...p, id, created_at: now, updated_at: now });
      await save();
      return id;
    },
    async updateProduct(id, p) {
      const d = await load();
      if (d.products.some((x) => x.slug === p.slug && x.id !== id)) throw new Error('DUPLICATE_SLUG');
      const i = d.products.findIndex((x) => x.id === id);
      if (i < 0) throw new Error('NOT_FOUND');
      d.products[i] = { ...d.products[i], ...p, id, updated_at: new Date().toISOString() };
      await save();
    },
    async deleteProduct(id) { const d = await load(); d.products = d.products.filter((x) => x.id !== id); await save(); },
    async listMessages() { return [...(await load()).messages].reverse(); },
    async createMessage(m) {
      const d = await load();
      d.messages.push({ ...m, id: ++d.seq.message, is_read: false, created_at: new Date().toISOString() });
      await save();
    },
    async setMessageRead(id, read) { const d = await load(); const m = d.messages.find((x) => x.id === id); if (m) m.is_read = read; await save(); },
    async deleteMessage(id) { const d = await load(); d.messages = d.messages.filter((x) => x.id !== id); await save(); },
  };
}

/* ───────────────────────── Dışa açılan API ───────────────────────── */

let driverPromise: Promise<Driver> | null = null;
export function db(): Promise<Driver> {
  if (!driverPromise) driverPromise = env('DB_HOST') ? mysqlDriver() : Promise.resolve(jsonDriver());
  return driverPromise;
}
export const usingMysql = () => !!env('DB_HOST');

/** Kısa yardımcılar */
// Site sayfaları bu iki yardımcıyı kullanır (yerel demo fotoğrafları yalnızca burada eklenir).
export const getProducts = async (o?: ListOptions) => withDemoPhotos(await (await db()).listProducts(o));
export const getProduct = async (slug: string) => { const p = await (await db()).getProduct(slug); return p ? withDemoPhotos([p])[0] : null; };
