import { defineMiddleware } from 'astro:middleware';
import { isAuthed } from './lib/auth';

// Canlıda .env dosyasını oku (Hostinger panelinden girilen değişkenler önceliklidir)
try { process.loadEnvFile?.('.env'); } catch { /* .env yok */ }

/** /admin altındaki tüm sayfalar ve /api/admin uçları oturum ister. */
export const onRequest = defineMiddleware(async (ctx, next) => {
  const p = ctx.url.pathname;
  const isAdmin = (p.startsWith('/admin') && p !== '/admin/giris') || p.startsWith('/api/admin');
  if (isAdmin && !isAuthed(ctx.cookies)) {
    if (p.startsWith('/api/')) return new Response('Unauthorized', { status: 401 });
    return ctx.redirect('/admin/giris');
  }
  const res = await next();
  if (p.startsWith('/admin')) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('Cache-Control', 'no-store');
  }
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('X-Frame-Options', 'SAMEORIGIN');
  return res;
});
