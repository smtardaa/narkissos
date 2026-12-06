// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// SITE_URL: alan adı alındığında .env içine yazın (ör. https://narkissos.com)
try { process.loadEnvFile?.('.env'); } catch { /* .env yoksa ortam değişkenleri */ }
const site = process.env.SITE_URL || 'https://narkissos.com';

// Sunucu bir proxy arkasında çalışırken (Hostinger) gelen alan adına güvenilmesi için.
// Yoksa form gönderimleri "Cross-site POST" hatası alır. Ek alan adları: ALLOWED_HOSTS=a.com,b.hostingersite.com
const siteHost = new URL(site).hostname.replace(/^www\./, '');
const extraHosts = (process.env.ALLOWED_HOSTS || '').split(',').map((h) => h.trim()).filter(Boolean);
const allowedDomains = [siteHost, `www.${siteHost}`, 'localhost', '127.0.0.1', ...extraHosts].map((hostname) => ({ hostname }));

export default defineConfig({
  site,
  security: { checkOrigin: true, allowedDomains },
  output: 'server',
  adapter: node({ mode: 'standalone', bodySizeLimit: 20 * 1024 * 1024 }),
  trailingSlash: 'ignore',
  compressHTML: true,
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  build: { inlineStylesheets: 'auto' },
});
