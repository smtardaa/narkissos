import type { APIRoute } from 'astro';
import { db } from '../../lib/db';

const hits = new Map<string, number[]>();
const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

/** İletişim formu: mesajı veritabanına yazar, admin panelde "Mesajlar" altında görünür. */
export const POST: APIRoute = async ({ request, clientAddress }) => {
  const ip = clientAddress || 'x';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return new Response('Too many requests', { status: 429 });

  let fd: FormData;
  try { fd = await request.formData(); } catch { return new Response('Bad request', { status: 400 }); }
  if (clean(fd.get('website'), 100)) return new Response('OK'); // bal küpü (bot)

  const name = clean(fd.get('name'), 120);
  const email = clean(fd.get('email'), 160);
  const message = String(fd.get('message') ?? '').trim().slice(0, 3000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || !fd.get('kvkk')) {
    return new Response('Invalid', { status: 422 });
  }
  recent.push(now); hits.set(ip, recent);
  await (await db()).createMessage({
    name, email,
    phone: clean(fd.get('phone'), 40) || null,
    product: clean(fd.get('product'), 255) || null,
    message,
    lang: fd.get('lang') === 'en' ? 'en' : 'tr',
  });
  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
};
