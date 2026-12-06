import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';

/** Admin panelden yüklenen ürün fotoğraflarını sunar (proje kökündeki uploads/ klasörü). */
const TYPES: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif' };

export const GET: APIRoute = async ({ params }) => {
  const dir = path.resolve(process.cwd(), 'uploads');
  const file = path.resolve(dir, params.path ?? '');
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!file.startsWith(dir + path.sep) || !type) return new Response('Not found', { status: 404 });
  try {
    const data = await fs.readFile(file);
    return new Response(data, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
};
