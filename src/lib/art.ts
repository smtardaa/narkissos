/**
 * Ürün çizimleri (SVG). Gerçek ürün fotoğrafları admin panelden yüklenene kadar
 * kılıf, charm ve setler bu vektör çizimlerle gösterilir. Hem sunucuda hem tarayıcıda
 * (Kombin Oluştur önizlemesi) aynı fonksiyonlar kullanılır.
 * Narkissos göndermesi: her ürünün altında hafif bir "su yansıması" çizilir.
 */

export interface ArtProduct {
  category: 'kilif' | 'charm' | 'set';
  size?: string | null;
  material?: string | null;
  colors?: { hex: string }[];
  charm_type?: string | null;
  icon?: string | null;
  booklet?: string | null;
  name_tr?: string;
}

const SIZE_RATIO: Record<string, number> = { A5: 15 / 21, A6: 10.5 / 14.8, Pocket: 9 / 14 };
const SIZE_REL: Record<string, number> = { A5: 1, A6: 14.8 / 21, Pocket: 14 / 21 };

/* ───── renk yardımcıları ───── */
function shade(hex: string, amt: number): string {
  const n = hex.replace('#', '');
  const v = parseInt(n.length === 3 ? n.split('').map((c) => c + c).join('') : n, 16);
  let r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  r = f(r); g = f(g); b = f(b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
const lum = (hex: string) => {
  const v = parseInt(hex.replace('#', ''), 16);
  return (0.299 * ((v >> 16) & 255) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255;
};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/* ───── metal tonları ───── */
function metal(material?: string | null) {
  return material === 'gumus'
    ? { a: '#F4F5F6', b: '#BFC3C7', c: '#868B90', line: '#6F7479' }
    : { a: '#F1DEAA', b: '#C9A45E', c: '#93713A', line: '#7A5C2C' };
}

function defs(uid: string, m: ReturnType<typeof metal>) {
  return `<defs>
  <linearGradient id="${uid}-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m.a}"/><stop offset=".55" stop-color="${m.b}"/><stop offset="1" stop-color="${m.c}"/></linearGradient>
  <linearGradient id="${uid}-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
  <linearGradient id="${uid}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="${uid}-refl" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#${uid}-fade)"/></mask>
</defs>`;
}

/* ───── simgeler (−20..20 kutusunda, merkez 0,0) ───── */
function starPts(r1: number, r2: number, n = 5) {
  const p: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1;
    const a = (Math.PI / n) * i - Math.PI / 2;
    p.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return p.join(' ');
}

export function iconSvg(icon: string | null | undefined, stroke: string, letter = 'A'): string {
  const s = `stroke="${stroke}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  if (!icon) return '';
  if (icon.startsWith('z:')) {
    return `<text x="0" y="1" text-anchor="middle" dominant-baseline="central" font-size="28" fill="${stroke}" font-family="'Segoe UI Symbol','Noto Sans Symbols 2','Apple Symbols',serif">${icon.slice(2)}&#xFE0E;</text>`;
  }
  switch (icon) {
    case 'moon': return `<path d="M5 -15 A15.5 15.5 0 1 0 5 15 A12 12 0 1 1 5 -15Z" fill="${stroke}"/>`;
    case 'sun': return `<circle r="7" ${s}/>${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<line x1="${(Math.cos(a) * 11).toFixed(1)}" y1="${(Math.sin(a) * 11).toFixed(1)}" x2="${(Math.cos(a) * 17).toFixed(1)}" y2="${(Math.sin(a) * 17).toFixed(1)}" ${s}/>`; }).join('')}`;
    case 'star': return `<polygon points="${starPts(16, 7)}" fill="${stroke}"/>`;
    case 'saturn': return `<circle r="8.5" fill="${stroke}"/><ellipse rx="18" ry="5.5" transform="rotate(-18)" ${s}/>`;
    case 'comet': return `<polygon points="${starPts(8, 3.5)}" transform="translate(8 -8)" fill="${stroke}"/><path d="M3 -3 L-16 16 M8 0 L-10 17 M0 -8 L-17 9" ${s} stroke-width="1.6"/>`;
    case 'wheel': return `<circle r="16" ${s}/><circle r="6" ${s}/>${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<line x1="${(Math.cos(a) * 6).toFixed(1)}" y1="${(Math.sin(a) * 6).toFixed(1)}" x2="${(Math.cos(a) * 16).toFixed(1)}" y2="${(Math.sin(a) * 16).toFixed(1)}" ${s} stroke-width="1.4"/>`; }).join('')}`;
    case 'narcissus': return `${Array.from({ length: 6 }, (_, i) => `<ellipse cx="0" cy="-10" rx="5.5" ry="9" transform="rotate(${i * 60})" ${s} stroke-width="1.8"/>`).join('')}<circle r="5" fill="${stroke}"/>`;
    case 'wave': return `<path d="M-17 -3 q4.25 -7 8.5 0 t8.5 0 t8.5 0 t8.5 0 M-17 7 q4.25 -7 8.5 0 t8.5 0 t8.5 0 t8.5 0" ${s}/>`;
    case 'leaf': return `<path d="M0 17 V-2 M0 -17 L5 -7 L13 -10 L10 -1 L17 2 L8 7 L9 13 L0 9 L-9 13 L-8 7 L-17 2 L-10 -1 L-13 -10 L-5 -7 Z" ${s} stroke-width="1.8"/>`;
    case 'snow': return `${[0, 60, 120].map((r) => `<g transform="rotate(${r})"><line y1="-17" y2="17" ${s}/><path d="M-5 -13 L0 -8 L5 -13 M-5 13 L0 8 L5 13" ${s} stroke-width="1.6"/></g>`).join('')}`;
    case 'letter': return `<text x="0" y="2" text-anchor="middle" dominant-baseline="central" font-size="27" font-family="'Cormorant Garamond',Georgia,serif" font-weight="600" fill="${stroke}">${esc(letter.slice(0, 1).toUpperCase())}</text>`;
    default: return `<polygon points="${starPts(16, 7)}" fill="${stroke}"/>`;
  }
}

/**
 * Charm çizimi, (x,y) halkanın asılma noktası olacak şekilde. Toplam boy ≈ 150·k.
 */
export function charmGroup(p: ArtProduct, uid: string, x: number, y: number, k = 1, letter = 'A'): string {
  const m = metal(p.material);
  const metalFill = `url(#${uid}-metal)`;
  const ring = `<circle cx="0" cy="8" r="8" fill="none" stroke="${metalFill}" stroke-width="3"/><ellipse cx="0" cy="22" rx="4" ry="6" fill="none" stroke="${metalFill}" stroke-width="2.6"/>`;
  const type = p.charm_type || 'kolye';
  let body = '';
  if (type === 'puskul') {
    const c = p.colors?.[0]?.hex || '#0F4A2F';
    const strands = Array.from({ length: 15 }, (_, i) => {
      const xx = -15 + i * 2.15;
      return `<path d="M${xx.toFixed(1)} 52 Q${(xx * 1.1).toFixed(1)} 95 ${(xx * 1.25).toFixed(1)} 138" stroke="${i % 3 ? c : shade(c, 0.18)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    }).join('');
    body = `<path d="M-7 28 h14 l3 24 h-20z" fill="${metalFill}"/><rect x="-11" y="46" width="22" height="8" rx="2" fill="${shade(c, -0.25)}"/>${strands}<rect x="-13" y="62" width="26" height="5" rx="2" fill="${metalFill}"/>`;
  } else if (type === 'atas') {
    body = `<path d="M-9 28 v74 a9 9 0 0 0 18 0 v-62 a6 6 0 0 0 -12 0 v54" fill="none" stroke="${metalFill}" stroke-width="3.2" stroke-linecap="round"/>
      <g transform="translate(0 124)"><circle r="20" fill="${metalFill}"/><circle r="20" fill="url(#${uid}-sheen)"/><circle r="16.5" fill="none" stroke="${m.line}" stroke-opacity=".35"/><g transform="scale(.62)">${iconSvg(p.icon, m.line, letter)}</g></g>`;
  } else if (type === 'kalem') {
    body = `<rect x="-9" y="28" width="18" height="40" rx="3" fill="${metalFill}"/><rect x="-9" y="28" width="18" height="40" rx="3" fill="url(#${uid}-sheen)"/>
      <rect x="-11" y="66" width="22" height="6" rx="2" fill="${m.c}"/><path d="M-7 72 h14 l-2 30 h-10z" fill="${metalFill}"/>
      <g transform="translate(0 124)"><circle r="21" fill="${metalFill}"/><circle r="21" fill="url(#${uid}-sheen)"/><g transform="scale(.66)">${iconSvg(p.icon, m.line, letter)}</g></g>`;
  } else {
    body = `<g transform="translate(0 66)"><circle r="38" fill="${metalFill}"/><circle r="38" fill="url(#${uid}-sheen)"/><circle r="32" fill="none" stroke="${m.line}" stroke-opacity=".35" stroke-width="1.2"/><g transform="scale(1.2)">${iconSvg(p.icon, m.line, letter)}</g></g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${k})">${ring}${body}</g>`;
}

/* ───── kılıf ───── */
export interface CoverOpts {
  uid: string;
  color: string;
  size?: string | null;
  relative?: boolean;       // boyutlar arası gerçek oran (Kombin önizlemesi)
  text?: string;            // kişiselleştirme
  charms?: ArtProduct[];    // ipe asılı charm'lar
  letters?: string[];
  reflection?: boolean;
}

export function coverGroup(o: CoverOpts) {
  const ratio = SIZE_RATIO[o.size || 'A5'] ?? SIZE_RATIO.A5;
  const maxH = 330;
  const h = o.relative ? maxH * (SIZE_REL[o.size || 'A5'] ?? 1) : maxH;
  const w = h * ratio;
  const x = 200 - w / 2 - 14;
  const y = 40 + (maxH - h);
  const c = o.color;
  const dark = shade(c, -0.32);
  const light = lum(c) > 0.62;
  const stitch = light ? shade(c, -0.28) : shade(c, 0.38);
  const cordY = y + h * 0.5;
  const tailX = x + w + 4;
  const deboss = light ? 'rgba(0,0,0,.22)' : 'rgba(0,0,0,.32)';
  const debossHi = 'rgba(255,255,255,.22)';
  const label = (o.text || '').trim().slice(0, 18);
  const fs = Math.max(11, Math.min(20, w / 11));
  const textEl = label
    ? `<g font-family="'Cormorant Garamond',Georgia,serif" font-size="${fs * 1.25}" letter-spacing="2" text-anchor="middle" font-style="italic"><text x="${x + w / 2 + 6}" y="${y + h * 0.8 + 1}" fill="${debossHi}">${esc(label)}</text><text x="${x + w / 2 + 6}" y="${y + h * 0.8}" fill="${deboss}">${esc(label)}</text></g>`
    : `<g font-family="Jost,Helvetica,Arial,sans-serif" font-size="${fs * 0.62}" letter-spacing="${fs * 0.32}" text-anchor="middle" font-weight="400"><text x="${x + w / 2 + 6}" y="${y + h * 0.86 + 1}" fill="${debossHi}">NARKISSOS</text><text x="${x + w / 2 + 6}" y="${y + h * 0.86}" fill="${deboss}">NARKISSOS</text></g>`;

  const charmMarks = (o.charms || []).map((ch, i, arr) => {
    const spread = arr.length === 1 ? 0 : (i - (arr.length - 1) / 2) * 30;
    // charm'lar ipin ucundan yelpaze gibi sarkar; sahne dışına taşmayacak şekilde sola kaydırılır
    void spread;
    const k = 0.66, gap = 42;
    const endX = tailX + 26, endY = cordY + 48;
    const startX = Math.min(endX - ((arr.length - 1) * gap) / 2, 372 - (arr.length - 1) * gap);
    const cx = startX + i * gap;
    const cy = endY + 10 + (i % 2) * 16;
    return `<path d="M${endX} ${endY} Q ${(endX + cx) / 2} ${endY + 2}, ${cx} ${cy + 3}" stroke="url(#${o.uid}-metal)" stroke-width="1.2" fill="none"/>` +
      charmGroup(ch, o.uid, cx, cy, k, o.letters?.[i] || 'A');
  }).join('');

  const cover = `
  <g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${c}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="url(#${o.uid}-sheen)"/>
    <rect x="${x}" y="${y}" width="15" height="${h}" rx="6" fill="${dark}" opacity=".55"/>
    <rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" rx="5" fill="none" stroke="${stitch}" stroke-width="1.4" stroke-dasharray="5 4" opacity=".9"/>
    ${textEl}
    <path d="M${x - 2} ${cordY} C ${x + w * 0.3} ${cordY - 3}, ${x + w * 0.7} ${cordY + 3}, ${tailX} ${cordY}" stroke="${dark}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M${x - 2} ${cordY} C ${x + w * 0.3} ${cordY - 3}, ${x + w * 0.7} ${cordY + 3}, ${tailX} ${cordY}" stroke="#fff" stroke-opacity=".18" stroke-width="1" fill="none"/>
    <path d="M${tailX} ${cordY} c 10 6, 12 22, 8 40 M${tailX} ${cordY} c 18 2, 22 20, 26 48" stroke="${dark}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="${tailX}" cy="${cordY}" r="4.2" fill="url(#${o.uid}-metal)"/>
  </g>`;

  const refl = o.reflection === false ? '' : `<g mask="url(#${o.uid}-refl)" opacity=".55"><g transform="translate(0 ${2 * (y + h) + 6}) scale(1 -1)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${c}"/></g></g>
  <ellipse cx="${x + w / 2}" cy="${y + h + 3}" rx="${w * 0.55}" ry="4" fill="#000" opacity=".07"/>`;

  return { svg: refl + cover + charmMarks, x, y, w, h };
}

const wrap = (uid: string, inner: string, label: string, mat?: string | null) =>
  `<svg viewBox="0 0 400 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(label)}" class="art">${defs(uid, metal(mat))}${inner}</svg>`;

/* ───── kitapçık (set) ───── */
function bookletGroup(kind: string | null | undefined, x: number, y: number, w: number, h: number) {
  let inner = '';
  const gx = x + w * 0.14, gy = y + h * 0.26, gw = w * 0.72;
  if (kind === 'cengel') {
    const n = 7, cs = gw / n;
    const black = new Set([3, 9, 12, 17, 22, 26, 31, 37, 40, 45]);
    for (let i = 0; i < n * n; i++) {
      const cx = gx + (i % n) * cs, cy = gy + Math.floor(i / n) * cs;
      inner += `<rect x="${cx}" y="${cy}" width="${cs}" height="${cs}" fill="${black.has(i) ? '#3B3E41' : '#fff'}" stroke="#9EA2A5" stroke-width=".6"/>`;
    }
  } else if (kind === 'kelime') {
    const letters = 'NERGİSAYNASUEKOYANSIMAKDURGUNLOTUSEYAZKIŞBAHAR';
    const n = 7, cs = gw / n;
    for (let i = 0; i < n * n; i++) {
      inner += `<text x="${gx + (i % n) * cs + cs / 2}" y="${gy + Math.floor(i / n) * cs + cs * 0.72}" font-size="${cs * 0.6}" text-anchor="middle" fill="#55595C" font-family="Jost,Arial,sans-serif">${letters[i % letters.length]}</text>`;
    }
    inner += `<rect x="${gx + 1}" y="${gy + cs * 0.12}" width="${cs * 6 - 2}" height="${cs * 0.8}" rx="${cs * 0.4}" fill="none" stroke="#0F4A2F" stroke-width="1.4"/>`;
  } else {
    const n = 9, cs = gw / n;
    const nums = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
    for (let i = 0; i < 81; i++) {
      const cx = gx + (i % n) * cs, cy = gy + Math.floor(i / n) * cs;
      inner += `<rect x="${cx}" y="${cy}" width="${cs}" height="${cs}" fill="#fff" stroke="#B5B8BB" stroke-width=".5"/>`;
      if (nums[i] !== '0') inner += `<text x="${cx + cs / 2}" y="${cy + cs * 0.74}" font-size="${cs * 0.62}" text-anchor="middle" fill="#3B3E41" font-family="Jost,Arial,sans-serif">${nums[i]}</text>`;
    }
    for (let b = 1; b < 3; b++) inner += `<line x1="${gx + b * cs * 3}" y1="${gy}" x2="${gx + b * cs * 3}" y2="${gy + gw}" stroke="#3B3E41" stroke-width="1.2"/><line x1="${gx}" y1="${gy + b * cs * 3}" x2="${gx + gw}" y2="${gy + b * cs * 3}" stroke="#3B3E41" stroke-width="1.2"/>`;
    inner += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gw}" fill="none" stroke="#3B3E41" stroke-width="1.4"/>`;
  }
  const title = kind === 'cengel' ? 'ÇENGEL' : kind === 'kelime' ? 'KELİME AVI' : 'SUDOKU';
  return `<g><rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" rx="4" fill="#000" opacity=".08"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#FBFAF7" stroke="#E2E0DA"/>
    <text x="${x + w / 2}" y="${y + h * 0.15}" font-size="${w * 0.075}" letter-spacing="${w * 0.02}" text-anchor="middle" fill="#0F4A2F" font-family="Jost,Arial,sans-serif">${title}</text>${inner}
    <text x="${x + w / 2}" y="${y + h * 0.93}" font-size="${w * 0.045}" letter-spacing="${w * 0.03}" text-anchor="middle" fill="#8B8E91" font-family="Jost,Arial,sans-serif">NARKISSOS</text></g>`;
}

/* ───── dışa açık: ürün çizimi ───── */
const CHARM_H: Record<string, number> = { kolye: 104, harf: 104, atas: 145, kalem: 146, puskul: 140 };

export function productArt(p: ArtProduct, opts: { uid: string; color?: string; charmLookup?: (slug: string) => ArtProduct | undefined; label?: string }) {
  const label = opts.label || p.name_tr || 'Narkissos';
  if (p.category === 'charm') {
    const H = CHARM_H[p.charm_type || 'kolye'] ?? 104;
    const k = Math.min(2.3, 300 / H);
    const top = (390 - H * k) / 2;
    const bottom = top + H * k;
    return wrap(opts.uid,
      `<g mask="url(#${opts.uid}-refl)" opacity=".4"><g transform="translate(0 ${2 * bottom + 4}) scale(1 -1)">${charmGroup(p, opts.uid, 200, top, k)}</g></g>
       <ellipse cx="200" cy="${bottom + 3}" rx="${30 * k}" ry="3" fill="#000" opacity=".06"/>${charmGroup(p, opts.uid, 200, top, k)}`,
      label, p.material);
  }
  const color = opts.color || p.colors?.[0]?.hex || '#0F4A2F';
  if (p.category === 'set') {
    const charm = p.icon ? opts.charmLookup?.(p.icon) : undefined;
    const cov = coverGroup({ uid: opts.uid, color, size: 'A5', reflection: true });
    return wrap(opts.uid,
      `<g transform="translate(172 92) rotate(4) scale(.6)">${bookletGroup(p.booklet, 0, 0, 236, 330)}</g>
       <g transform="translate(-42 52) scale(.8)">${cov.svg}</g>
       ${charm ? charmGroup(charm, opts.uid, 350, 214, 0.82) : ''}`,
      label, charm?.material);
  }
  const cov = coverGroup({ uid: opts.uid, color, size: p.size });
  return wrap(opts.uid, cov.svg, label);
}

/** Kombin önizlemesi */
export function comboArt(o: { uid: string; color: string; size: string; text?: string; charms: ArtProduct[]; letters?: string[]; label?: string }) {
  const cov = coverGroup({ uid: o.uid, color: o.color, size: o.size, relative: true, text: o.text, charms: o.charms, letters: o.letters });
  return wrap(o.uid, cov.svg, o.label || 'Kombin önizlemesi', o.charms.find((c) => c.material === 'gumus') ? 'gumus' : 'pirinc');
}
