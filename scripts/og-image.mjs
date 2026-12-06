/** public/og-default.png (1200×630) sosyal medya paylaşım görselini üretir:  npm run og */
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef1ee"/></linearGradient>
    <linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F4A2F" stop-opacity=".28"/><stop offset="1" stop-color="#0F4A2F" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#w)"/>
  <rect x="0" y="0" width="1200" height="14" fill="#0F4A2F"/>
  <text x="600" y="300" text-anchor="middle" font-family="Jost, Helvetica, Arial, sans-serif" font-weight="300" font-size="104" letter-spacing="34" fill="#0F4A2F">NARKISSOS</text>
  <g transform="translate(0 612) scale(1 -1)"><text x="600" y="300" text-anchor="middle" font-family="Jost, Helvetica, Arial, sans-serif" font-weight="300" font-size="104" letter-spacing="34" fill="url(#r)">NARKISSOS</text></g>
  <text x="600" y="420" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="34" fill="#44474a">Hakiki deri ajanda kılıfları &amp; charm’lar</text>
  <path d="M380 470 Q 420 455 460 470 T 540 470 T 620 470 T 700 470 T 780 470 T 820 470" fill="none" stroke="#0F4A2F" stroke-opacity=".35"/>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og-default.png');
console.log('✔ public/og-default.png oluşturuldu');
