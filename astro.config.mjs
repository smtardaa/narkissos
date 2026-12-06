// @ts-check
import { defineConfig } from 'astro/config';

/**
 * Statik site: GitHub Actions ile derlenip GitHub Pages'te yayınlanır.
 *  SITE_URL  → sitenin kök adresi   (ör. https://smtardaa.github.io  veya  https://narkissos.com)
 *  BASE_PATH → alt klasör           (ör. /narkissos ; kendi alan adınızda boş bırakın)
 * GitHub Actions bu iki değeri otomatik doldurur (.github/workflows/deploy.yml).
 */
try { process.loadEnvFile?.('.env'); } catch { /* .env yoksa ortam değişkenleri */ }

export default defineConfig({
  site: process.env.SITE_URL || 'https://narkissos.com',
  base: process.env.BASE_PATH || '/',
  output: 'static',
  trailingSlash: 'ignore',
  compressHTML: true,
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  build: { inlineStylesheets: 'auto' },
});
