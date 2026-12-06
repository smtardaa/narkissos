/**
 * Admin kimlik doğrulama: tek yönetici hesabı (.env), scrypt şifre karması,
 * HMAC imzalı oturum çerezi. Harici paket gerektirmez.
 */
import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';

const env = (k: string) => process.env[k] ?? (import.meta.env as Record<string, string | undefined>)[k] ?? '';
const COOKIE = 'nk_admin';
const MAX_AGE = 60 * 60 * 12; // 12 saat

function secret() {
  const s = env('SESSION_SECRET');
  if (!s && import.meta.env.PROD) throw new Error('SESSION_SECRET tanımlı değil (.env)');
  return s || 'dev-only-secret-change-me';
}

/** "scrypt$salt$hash" biçiminde karma üretir (scripts/hash-password.mjs ile aynı). */
export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(pw: string, stored: string) {
  const [alg, salt, hash] = stored.split('$');
  if (alg !== 'scrypt' || !salt || !hash) return false;
  const test = crypto.scryptSync(pw, salt, 64);
  const real = Buffer.from(hash, 'hex');
  return real.length === test.length && crypto.timingSafeEqual(real, test);
}

/** Yerel geliştirmede ADMIN_PASSWORD_HASH yoksa varsayılan şifre: narkissos (yalnızca dev). */
export function checkLogin(user: string, pw: string) {
  const u = env('ADMIN_USER') || 'admin';
  const h = env('ADMIN_PASSWORD_HASH');
  if (!h) return !import.meta.env.PROD && user === u && pw === 'narkissos';
  return user === u && verifyPassword(pw, h);
}

const sign = (v: string) => crypto.createHmac('sha256', secret()).update(v).digest('base64url');

export function createSession(cookies: AstroCookies, secure: boolean) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `${env('ADMIN_USER') || 'admin'}.${exp}`;
  cookies.set(COOKIE, `${payload}.${sign(payload)}`, { httpOnly: true, sameSite: 'strict', secure, path: '/', maxAge: MAX_AGE });
}

export function destroySession(cookies: AstroCookies) { cookies.delete(COOKIE, { path: '/' }); }

export function isAuthed(cookies: AstroCookies) {
  const v = cookies.get(COOKIE)?.value;
  if (!v) return false;
  const i = v.lastIndexOf('.');
  const payload = v.slice(0, i), sig = v.slice(i + 1);
  const good = sign(payload);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return false;
  const exp = Number(payload.split('.').pop());
  return exp > Date.now() / 1000;
}

/* Basit giriş denemesi sınırlayıcı (bellek içi) */
const attempts = new Map<string, { n: number; until: number }>();
export function loginLimited(ip: string) {
  const a = attempts.get(ip);
  return !!a && a.n >= 5 && a.until > Date.now();
}
export function loginFailed(ip: string) {
  const a = attempts.get(ip) ?? { n: 0, until: 0 };
  a.n = a.until < Date.now() ? 1 : a.n + 1;
  a.until = Date.now() + 15 * 60 * 1000;
  attempts.set(ip, a);
}
export function loginOk(ip: string) { attempts.delete(ip); }
