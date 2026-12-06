// Narkissos – sabit katalog sözlüğü + açılış ürünleri (seed).
// Bu dosya hem site (Astro) hem de scripts/db-setup.mjs tarafından kullanılır.
// Canlıdaki ürünler admin panelden yönetilir; bu liste sadece ilk kurulumda veritabanına yazılır.

/** Mevsim koleksiyonları – her mevsimin 4 rengi var. Koleksiyon adları Narkissos mitinden gelir. */
export const SEASONS = {
  ilkbahar: {
    tr: 'İlkbahar', en: 'Spring',
    collection: { tr: 'Nergis', en: 'Narcissus' },
    story: {
      tr: 'Nehir kıyısında açan ilk nergisin tonları: taze, yumuşak ve ışıklı.',
      en: 'The tones of the first narcissus blooming by the river: fresh, soft and luminous.',
    },
    colors: [
      { key: 'nergis', tr: 'Nergis Sarısı', en: 'Narcissus Yellow', hex: '#D9B44A' },
      { key: 'adacayi', tr: 'Adaçayı', en: 'Sage', hex: '#93A684' },
      { key: 'pudra', tr: 'Pudra', en: 'Powder Rose', hex: '#D9AFA5' },
      { key: 'krem', tr: 'Krem', en: 'Cream', hex: '#E8DDC6' },
    ],
  },
  yaz: {
    tr: 'Yaz', en: 'Summer',
    collection: { tr: 'Yansıma', en: 'Reflection' },
    story: {
      tr: 'Durgun suya düşen yaz ışığı: derin mavi, sıcak kum ve mercan.',
      en: 'Summer light falling on still water: deep blue, warm sand and coral.',
    },
    colors: [
      { key: 'deniz', tr: 'Deniz Mavisi', en: 'Sea Blue', hex: '#2E6A86' },
      { key: 'kum', tr: 'Kum', en: 'Sand', hex: '#CFB892' },
      { key: 'mercan', tr: 'Mercan', en: 'Coral', hex: '#C9705F' },
      { key: 'zeytin', tr: 'Zeytin', en: 'Olive', hex: '#6F7445' },
    ],
  },
  sonbahar: {
    tr: 'Sonbahar', en: 'Autumn',
    collection: { tr: 'Eko', en: 'Echo' },
    story: {
      tr: 'Ormanda yankılanan Eko’nun sesi gibi: sıcak, derin ve olgun tonlar.',
      en: 'Like Echo’s voice resounding through the forest: warm, deep and mellow tones.',
    },
    colors: [
      { key: 'taba', tr: 'Taba', en: 'Tan', hex: '#9B5530' },
      { key: 'bordo', tr: 'Bordo', en: 'Burgundy', hex: '#62222F' },
      { key: 'hardal', tr: 'Hardal', en: 'Mustard', hex: '#B9862E' },
      { key: 'kahve', tr: 'Kahve', en: 'Coffee', hex: '#4A3326' },
    ],
  },
  kis: {
    tr: 'Kış', en: 'Winter',
    collection: { tr: 'Durgun Su', en: 'Still Water' },
    story: {
      tr: 'Buz tutmuş bir gölün sessizliği: gece mavisi, antrasit ve orman yeşili.',
      en: 'The silence of a frozen lake: midnight blue, anthracite and forest green.',
    },
    colors: [
      { key: 'gece', tr: 'Gece Mavisi', en: 'Midnight Blue', hex: '#1F2A44' },
      { key: 'antrasit', tr: 'Antrasit', en: 'Anthracite', hex: '#36393D' },
      { key: 'orman', tr: 'Orman Yeşili', en: 'Forest Green', hex: '#1D4A37' },
      { key: 'tas', tr: 'Taş', en: 'Stone', hex: '#D9D4CA' },
    ],
  },
};

export const SIZES = {
  A5: { label: 'A5', cm: '15 × 21 cm', w: 15, h: 21 },
  A6: { label: 'A6', cm: '10,5 × 14,8 cm', w: 10.5, h: 14.8 },
  Pocket: { label: 'Pocket', cm: '9 × 14 cm', w: 9, h: 14 },
};

export const CATEGORIES = {
  kilif: { tr: 'Ajanda Kılıfları', en: 'Planner Covers', one: { tr: 'Ajanda Kılıfı', en: 'Planner Cover' } },
  charm: { tr: 'Charm’lar', en: 'Charms', one: { tr: 'Charm', en: 'Charm' } },
  set: { tr: 'Setler', en: 'Sets', one: { tr: 'Set', en: 'Set' } },
};

export const THEMES = {
  gok: { tr: 'Gök Cisimleri', en: 'Celestial' },
  burc: { tr: 'Burçlar', en: 'Zodiac' },
  mevsim: { tr: 'Mevsimler', en: 'Seasons' },
  kisisel: { tr: 'Kişisel', en: 'Personal' },
};

export const CHARM_TYPES = {
  kolye: { tr: 'Kolye Ucu', en: 'Pendant' },
  atas: { tr: 'Ataş Charm', en: 'Clip Charm' },
  kalem: { tr: 'Kalem Süsü', en: 'Pen Topper' },
  puskul: { tr: 'Püskül', en: 'Tassel' },
  harf: { tr: 'Harf Charm', en: 'Letter Charm' },
};

export const BOOKLETS = {
  sudoku: { tr: 'Sudoku', en: 'Sudoku' },
  cengel: { tr: 'Çengel Bulmaca', en: 'Crossword' },
  kelime: { tr: 'Kelime Avı', en: 'Word Search' },
};

export const STOCK = {
  in_stock: { tr: 'Stokta', en: 'In stock' },
  low_stock: { tr: 'Son birkaç adet', en: 'Only a few left' },
  preorder: { tr: 'Sipariş üzerine', en: 'Made to order' },
  out_of_stock: { tr: 'Tükendi', en: 'Sold out' },
};

export const MATERIALS = {
  'hakiki-deri': { tr: 'Hakiki Deri', en: 'Genuine Leather' },
  pirinc: { tr: 'Pirinç, altın kaplama', en: 'Gold-plated brass' },
  gumus: { tr: '925 Ayar Gümüş', en: '925 Sterling Silver' },
  ipek: { tr: 'İpek iplik', en: 'Silk thread' },
};

/** Türkçe karakterleri sadeleştirerek URL dostu slug üretir. */
export function slugify(text) {
  const map = { ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'c', Ğ: 'g', Ö: 'o', Ş: 's', Ü: 'u' };
  return String(text)
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (ch) => map[ch])
    .toLowerCase()
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/* ───────────────────────── Seed ürünleri ───────────────────────── */

const PRICES = {
  A5: { try: 1850, usd: 54 },
  A6: { try: 1550, usd: 45 },
  Pocket: { try: 1350, usd: 39 },
};

const SIZE_DESC = {
  A5: { tr: 'Günlük planlama ve not tutmak için en geniş alan.', en: 'The roomiest format for daily planning and note-taking.' },
  A6: { tr: 'Çantaya kolayca sığan, dengeli bir boyut.', en: 'A balanced size that slips easily into any bag.' },
  Pocket: { tr: 'Cebinizde taşıyabileceğiniz kadar kompakt.', en: 'Compact enough to carry in your pocket.' },
};

const goldCharm = (c) => ({ material: 'pirinc', colors: [{ key: 'altin', tr: 'Altın', en: 'Gold', hex: '#C6A15B' }], ...c });

function covers() {
  const out = [];
  let order = 1;
  for (const [seasonKey, s] of Object.entries(SEASONS)) {
    for (const size of ['A5', 'A6', 'Pocket']) {
      out.push({
        slug: slugify(`${s.collection.tr} ${size} deri ajanda kilifi`),
        category: 'kilif',
        name_tr: `${s.collection.tr} ${size} Deri Ajanda Kılıfı`,
        name_en: `${s.collection.en} ${size} Leather Planner Cover`,
        description_tr: `${s.story.tr} ${SIZE_DESC[size].tr} Hakiki deriden elde dikilir; ince deri ipi kılıfın etrafına dolanarak ajandanızı kapalı ve güvende tutar. Ön kapağa isim veya baş harf baskısı yapılabilir.`,
        description_en: `${s.story.en} ${SIZE_DESC[size].en} Hand-stitched from genuine leather; a slim leather cord wraps around the cover to keep your planner closed and safe. The front can be personalised with a name or initials.`,
        size,
        material: 'hakiki-deri',
        colors: s.colors,
        price_try: PRICES[size].try,
        price_usd: PRICES[size].usd,
        images: [],
        stock: size === 'Pocket' && seasonKey === 'kis' ? 'low_stock' : 'in_stock',
        season: seasonKey,
        theme: 'mevsim',
        charm_type: null,
        booklet: null,
        featured: size === 'A5',
        is_new: seasonKey === 'kis',
        sort_order: order++,
      });
    }
  }
  return out;
}

const CHARM_SEED = [
  // Gök cisimleri
  { slug: 'hilal-ay-kolye-ucu-charm', type: 'kolye', theme: 'gok', icon: 'moon', tr: 'Hilal Ay Kolye Ucu', en: 'Crescent Moon Pendant', try: 390, usd: 12, featured: true },
  { slug: 'gunes-kolye-ucu-charm', type: 'kolye', theme: 'gok', icon: 'sun', tr: 'Güneş Kolye Ucu', en: 'Sun Pendant', try: 390, usd: 12 },
  { slug: 'yildiz-atas-charm', type: 'atas', theme: 'gok', icon: 'star', tr: 'Yıldız Ataş Charm', en: 'Star Clip Charm', try: 290, usd: 9, featured: true },
  { slug: 'saturn-kolye-ucu-charm', type: 'kolye', theme: 'gok', icon: 'saturn', tr: 'Satürn Kolye Ucu', en: 'Saturn Pendant', try: 420, usd: 13, isNew: true },
  { slug: 'kuyruklu-yildiz-kalem-susu', type: 'kalem', theme: 'gok', icon: 'comet', tr: 'Kuyruklu Yıldız Kalem Süsü', en: 'Comet Pen Topper', try: 320, usd: 10 },
  { slug: 'gece-gokyuzu-puskul', type: 'puskul', theme: 'gok', icon: 'tassel', tr: 'Gece Gökyüzü Püskül', en: 'Night Sky Tassel', try: 250, usd: 8, material: 'ipek', color: { key: 'gece', tr: 'Gece Mavisi', en: 'Midnight Blue', hex: '#1F2A44' } },
  // Burçlar
  { slug: 'koc-burcu-charm', type: 'kolye', theme: 'burc', icon: 'z:♈', tr: 'Koç Burcu Charm', en: 'Aries Charm', try: 350, usd: 11 },
  { slug: 'aslan-burcu-charm', type: 'kolye', theme: 'burc', icon: 'z:♌', tr: 'Aslan Burcu Charm', en: 'Leo Charm', try: 350, usd: 11, featured: true },
  { slug: 'terazi-burcu-charm', type: 'kolye', theme: 'burc', icon: 'z:♎', tr: 'Terazi Burcu Charm', en: 'Libra Charm', try: 350, usd: 11 },
  { slug: 'akrep-burcu-charm', type: 'kolye', theme: 'burc', icon: 'z:♏', tr: 'Akrep Burcu Charm', en: 'Scorpio Charm', try: 350, usd: 11, isNew: true },
  { slug: 'balik-burcu-charm', type: 'kolye', theme: 'burc', icon: 'z:♓', tr: 'Balık Burcu Charm', en: 'Pisces Charm', try: 350, usd: 11 },
  { slug: 'burc-carki-atas-charm', type: 'atas', theme: 'burc', icon: 'wheel', tr: 'Burç Çarkı Ataş Charm', en: 'Zodiac Wheel Clip Charm', try: 310, usd: 10 },
  // Mevsimler
  { slug: 'nergis-cicegi-kolye-ucu', type: 'kolye', theme: 'mevsim', season: 'ilkbahar', icon: 'narcissus', tr: 'Nergis Çiçeği Kolye Ucu', en: 'Narcissus Flower Pendant', try: 450, usd: 13, featured: true },
  { slug: 'dalga-atas-charm', type: 'atas', theme: 'mevsim', season: 'yaz', icon: 'wave', tr: 'Dalga Ataş Charm', en: 'Wave Clip Charm', try: 290, usd: 9 },
  { slug: 'akcaagac-yapragi-kolye-ucu', type: 'kolye', theme: 'mevsim', season: 'sonbahar', icon: 'leaf', tr: 'Akçaağaç Yaprağı Kolye Ucu', en: 'Maple Leaf Pendant', try: 390, usd: 12 },
  { slug: 'kar-tanesi-kalem-susu', type: 'kalem', theme: 'mevsim', season: 'kis', icon: 'snow', tr: 'Kar Tanesi Kalem Süsü', en: 'Snowflake Pen Topper', try: 320, usd: 10, isNew: true },
  { slug: 'irish-yesili-puskul', type: 'puskul', theme: 'mevsim', season: 'ilkbahar', icon: 'tassel', tr: 'İrlanda Yeşili Püskül', en: 'Irish Green Tassel', try: 250, usd: 8, material: 'ipek', color: { key: 'yesil', tr: 'Koyu Yeşil', en: 'Deep Green', hex: '#0F4A2F' }, featured: true },
  { slug: 'su-yansimasi-puskul', type: 'puskul', theme: 'mevsim', season: 'yaz', icon: 'tassel', tr: 'Su Yansıması Püskül', en: 'Water Reflection Tassel', try: 250, usd: 8, material: 'ipek', color: { key: 'su', tr: 'Su Yeşili', en: 'Aqua', hex: '#5E8F8A' } },
  // Kişisel
  { slug: 'harf-charm-altin', type: 'harf', theme: 'kisisel', icon: 'letter', tr: 'Harf Charm – Altın', en: 'Letter Charm – Gold', try: 330, usd: 10, featured: true },
  { slug: 'harf-charm-gumus', type: 'harf', theme: 'kisisel', icon: 'letter', tr: 'Harf Charm – Gümüş', en: 'Letter Charm – Silver', try: 360, usd: 11, material: 'gumus', color: { key: 'gumus', tr: 'Gümüş', en: 'Silver', hex: '#B8BCC0' } },
];

function charms() {
  return CHARM_SEED.map((c, i) => {
    const t = CHARM_TYPES[c.type];
    const isLetter = c.type === 'harf';
    return goldCharm({
      slug: c.slug,
      category: 'charm',
      name_tr: c.tr,
      name_en: c.en,
      description_tr: `${t.tr} formunda, ajanda kılıfınızın ipine veya halkasına kolayca takılan zarif bir detay. ${isLetter ? 'Dilediğiniz harfi sipariş notunda belirtin.' : 'Tüm Narkissos kılıflarıyla uyumludur.'} Halka ile takılır.`,
      description_en: `An elegant ${t.en.toLowerCase()} that attaches easily to your cover’s cord or ring. ${isLetter ? 'Tell us your letter in the order note.' : 'Compatible with every Narkissos cover.'} Attaches with a ring.`,
      size: null,
      ...(c.material ? { material: c.material } : {}),
      ...(c.color ? { colors: [c.color] } : {}),
      price_try: c.try,
      price_usd: c.usd,
      images: [],
      stock: c.slug === 'saturn-kolye-ucu-charm' ? 'low_stock' : 'in_stock',
      season: c.season || null,
      theme: c.theme,
      charm_type: c.type,
      icon: c.icon,
      booklet: null,
      featured: !!c.featured,
      is_new: !!c.isNew,
      sort_order: 100 + i,
    });
  });
}

const SET_SEED = [
  { n: 1, season: 'ilkbahar', booklet: 'sudoku', charm: 'nergis-cicegi-kolye-ucu' },
  { n: 2, season: 'yaz', booklet: 'cengel', charm: 'dalga-atas-charm' },
  { n: 3, season: 'sonbahar', booklet: 'kelime', charm: 'akcaagac-yapragi-kolye-ucu' },
  { n: 4, season: 'kis', booklet: 'sudoku', charm: 'kar-tanesi-kalem-susu' },
];

function sets() {
  return SET_SEED.map((s, i) => {
    const season = SEASONS[s.season];
    const b = BOOKLETS[s.booklet];
    return {
      slug: `set-${s.n}`,
      category: 'set',
      name_tr: `Set-${s.n}`,
      name_en: `Set-${s.n}`,
      description_tr: `${season.collection.tr} A5 deri ajanda kılıfı + A5 ölçüsünde ${b.tr} kitapçığı + 1 adet uyumlu charm. Kitapçıklar yalnızca setlerle sunulur ve kılıfın iç cebine tam oturur.`,
      description_en: `${season.collection.en} A5 leather planner cover + an A5 ${b.en} booklet + 1 matching charm. Booklets are only available in sets and fit the cover’s inner pocket perfectly.`,
      size: 'A5',
      material: 'hakiki-deri',
      colors: season.colors,
      price_try: 2250,
      price_usd: 65,
      images: [],
      stock: 'in_stock',
      season: s.season,
      theme: 'mevsim',
      charm_type: null,
      icon: s.charm,
      booklet: s.booklet,
      featured: false,
      is_new: false,
      sort_order: 200 + i,
    };
  });
}

export const SEED_PRODUCTS = [...covers(), ...charms(), ...sets()];
