/** Dil yönetimi: Türkçe varsayılan ( / ), İngilizce /en/ altında. */
export type Lang = 'tr' | 'en';
export const LANGS: Lang[] = ['tr', 'en'];

/** Sayfa anahtarı → her dildeki yol */
export const ROUTES = {
  home: { tr: '/', en: '/en/' },
  covers: { tr: '/kiliflar', en: '/en/covers' },
  charms: { tr: '/charmlar', en: '/en/charms' },
  sets: { tr: '/setler', en: '/en/sets' },
  product: { tr: '/urun', en: '/en/product' },
  build: { tr: '/kombin', en: '/en/build' },
  about: { tr: '/hakkimizda', en: '/en/about' },
  faq: { tr: '/sss', en: '/en/faq' },
  contact: { tr: '/iletisim', en: '/en/contact' },
  favorites: { tr: '/favoriler', en: '/en/favorites' },
  search: { tr: '/arama', en: '/en/search' },
  kvkk: { tr: '/kvkk', en: '/en/privacy' },
  cookies: { tr: '/cerez-politikasi', en: '/en/cookies' },
  distance: { tr: '/mesafeli-satis-sozlesmesi', en: '/en/distance-sales-agreement' },
} as const;
export type RouteKey = keyof typeof ROUTES;

/** Site bir alt klasörde yayınlanıyorsa (GitHub Pages: /narkissos) tüm yerel yolların başına eklenir. */
const BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
export const withBase = (p: string) => (/^(https?:|mailto:|tel:|#|data:)/.test(p) || (BASE && (p === BASE || p.startsWith(BASE + '/'))) ? p : BASE + (p.startsWith('/') ? p : '/' + p));
export const stripBase = (p: string) => (BASE && (p === BASE || p.startsWith(BASE + '/')) ? p.slice(BASE.length) || '/' : p);

export const route = (key: RouteKey, lang: Lang) => withBase(ROUTES[key][lang]);
export const productUrl = (slug: string, lang: Lang) => withBase(`${ROUTES.product[lang]}/${slug}`);

/** Bulunulan yolun diğer dildeki karşılığı (dil değiştirici için). */
export function alternatePath(pathname: string, to: Lang): string {
  const clean = stripBase(pathname).replace(/\/+$/, '') || '/';
  for (const r of Object.values(ROUTES)) {
    for (const l of LANGS) {
      const base = r[l].replace(/\/+$/, '') || '/';
      if (clean === base) return withBase(r[to]);
      if (base !== '/' && clean.startsWith(base + '/')) return withBase(r[to].replace(/\/+$/, '') + clean.slice(base.length));
    }
  }
  return withBase(ROUTES.home[to]);
}

export const langFromPath = (pathname: string): Lang => { const p = stripBase(pathname); return p === '/en' || p.startsWith('/en/') ? 'en' : 'tr'; };

/** Arayüz metinleri */
const UI = {
  tr: {
    skip: 'İçeriğe geç',
    menu: 'Menü', close: 'Kapat', search: 'Ara', searchPlaceholder: 'Kılıf, charm, renk ara…',
    favorites: 'Favoriler', currency: 'Para birimi', language: 'Dil',
    navCovers: 'Kılıflar', navCharms: 'Charm’lar', navBuild: 'Kombinini Oluştur', navSets: 'Setler', navAbout: 'Hakkımızda', navFaq: 'SSS', navContact: 'İletişim',
    heroEyebrow: 'El yapımı hakiki deri',
    heroTitle: 'Kendine bakmanın en zarif hâli.',
    heroText: 'Mevsimlerin renkleriyle dikilen ajanda kılıfları ve onları size ait kılan charm’lar.',
    heroCta: 'Kılıfları keşfet', heroCta2: 'Kombinini oluştur',
    seasonsTitle: 'Mevsim Koleksiyonları', seasonsText: 'Her mevsim, Narkissos mitinden adını alan dört renkle gelir.',
    featuredCovers: 'Öne çıkan kılıflar', charmShowcase: 'Charm vitrini', charmShowcaseText: 'Gök cisimleri, burçlar ve mevsimler. Halkayla takılır, her kılıfla uyumludur.',
    newArrivals: 'Yeni gelenler', viewAll: 'Tümünü gör',
    buildTitle: 'Kılıfını seç, charm’ını ekle.', buildText: 'Kendi kombinini oluştur, önizlemesini anında gör ve WhatsApp’tan tek dokunuşla sor.',
    setsBand: 'Oyun kitapçıklı setler', setsBandText: 'Sudoku, çengel bulmaca ve kelime avı kitapçıkları yalnızca A5 kılıf setleriyle sunulur.',
    instagram: 'Instagram’da Narkissos', instagramSoon: 'Instagram hesabımız çok yakında burada.',
    aboutTeaserTitle: 'Bir yansımadan doğdu',
    filters: 'Filtreler', clearFilters: 'Temizle', size: 'Boyut', color: 'Renk', material: 'Malzeme', price: 'Fiyat', theme: 'Tema', type: 'Tür', season: 'Mevsim', all: 'Tümü',
    sort: 'Sırala', sortDefault: 'Önerilen', sortPriceAsc: 'Fiyat: artan', sortPriceDesc: 'Fiyat: azalan', sortNew: 'En yeni',
    results: 'ürün', noResults: 'Bu filtrelere uygun ürün bulunamadı.', minPrice: 'En az', maxPrice: 'En çok',
    addFav: 'Favorilere ekle', removeFav: 'Favorilerden çıkar', newBadge: 'Yeni',
    stock: 'Stok durumu', dimensions: 'Ölçü', colorsLabel: 'Renk seçimi', sizeSelect: 'Boyut seçimi',
    personalize: 'Kişiselleştirme (isteğe bağlı)', personalizeHint: 'Kapağa basılacak isim veya baş harfler', personalizeLetter: 'İstediğiniz harf',
    orderWhatsapp: 'WhatsApp ile sipariş ver', orderContact: 'Satın almak için iletişime geç',
    contactModalTitle: 'Size nasıl ulaşalım?', contactModalText: 'Dilediğiniz kanaldan yazın; siparişinizi birlikte netleştirelim.',
    instagramDm: 'Instagram’dan DM gönder', instagramDmSoon: 'Instagram (yakında)', orFillForm: 'veya formu doldurun',
    matchingCharms: 'Bu kılıfa yakışan charm’lar', matchingCovers: 'Bu charm’ın yakıştığı kılıflar', setContents: 'Set içeriği', youMayLike: 'Bunları da sevebilirsiniz',
    shareDetails: 'Detaylar', care: 'Bakım', careText: 'Deriyi doğrudan güneş ışığından ve nemden koruyun. Yılda birkaç kez renksiz deri kremiyle besleyin.',
    shipping: 'Kargo & teslimat', shippingText: 'Kişiselleştirilmemiş ürünler 1–3 iş gününde, kişiselleştirilmiş ürünler 5–7 iş gününde kargoya verilir.',
    compatible: 'Tüm Narkissos kılıflarıyla uyumlu · Halka ile takılır',
    booklet: 'Kitapçık', includedCharm: 'Charm', includedCover: 'Kılıf',
    favTitle: 'Favorilerim', favEmpty: 'Henüz favori ürününüz yok. Beğendiğiniz ürünlerdeki kalbe dokunun.', favNote: 'Favorileriniz bu tarayıcıda saklanır.', favAskAll: 'Tüm favorileri WhatsApp’tan sor',
    searchTitle: 'Arama', searchResultsFor: 'için sonuçlar', searchEmpty: 'Sonuç bulunamadı. Farklı bir kelime deneyin.',
    formName: 'Ad Soyad', formEmail: 'E-posta', formPhone: 'Telefon (isteğe bağlı)', formProduct: 'İlgilendiğiniz ürün', formMessage: 'Mesajınız', formSend: 'Gönder', formSendWa: 'WhatsApp ile gönder', formWa: 'Mesajınız WhatsApp’ta hazırlandı; göndermek için WhatsApp’taki gönder tuşuna dokunun.', formSending: 'Gönderiliyor…',
    formOk: 'Teşekkürler! Mesajınız bize ulaştı, en kısa sürede dönüş yapacağız.', formErr: 'Mesaj gönderilemedi. Lütfen tekrar deneyin veya WhatsApp’tan yazın.',
    formKvkk: 'Kişisel verilerimin, talebime yanıt verilmesi amacıyla işlenmesine ilişkin aydınlatma metnini okudum.',
    cookieText: 'Sitemizin çalışması için gerekli çerezleri kullanıyoruz. İzin verirseniz, ziyaret istatistikleri için Google Analytics çerezleri de kullanılır.',
    cookieAccept: 'Kabul et', cookieReject: 'Yalnızca gerekli', cookieMore: 'Çerez politikası',
    footerTagline: 'Hakiki deri ajanda kılıfları ve charm’lar.', footerShop: 'Mağaza', footerHelp: 'Yardım', footerLegal: 'Yasal', footerFollow: 'Takip et',
    rights: 'Tüm hakları saklıdır.', priceNote: 'Fiyatlara KDV dahildir.',
    waGreeting: 'Merhaba Narkissos! Şu ürün hakkında bilgi almak / sipariş vermek istiyorum:',
    waGeneral: 'Merhaba Narkissos! Bilgi almak istiyorum.',
    buildStep1: 'Boyut', buildStep2: 'Kılıf & renk', buildStep3: 'Charm’lar', buildStep4: 'Kişiselleştir',
    buildMax: 'En fazla 3 charm ekleyebilirsiniz.', buildTotal: 'Kombin toplamı', buildSummary: 'Kombininiz', buildPreview: 'Önizleme',
    buildWa: 'Bu kombini WhatsApp’tan sor', buildReset: 'Sıfırla', buildNoCharm: 'Charm eklenmedi',
    notFound: 'Aradığınız sayfa suyun derinliklerinde kaybolmuş.', backHome: 'Ana sayfaya dön',
    breadcrumbHome: 'Ana sayfa',
  },
  en: {
    skip: 'Skip to content',
    menu: 'Menu', close: 'Close', search: 'Search', searchPlaceholder: 'Search covers, charms, colours…',
    favorites: 'Favourites', currency: 'Currency', language: 'Language',
    navCovers: 'Covers', navCharms: 'Charms', navBuild: 'Build Your Combo', navSets: 'Sets', navAbout: 'About', navFaq: 'FAQ', navContact: 'Contact',
    heroEyebrow: 'Handmade genuine leather',
    heroTitle: 'The most elegant way to reflect yourself.',
    heroText: 'Planner covers stitched in the colours of the seasons, and the charms that make them yours.',
    heroCta: 'Explore covers', heroCta2: 'Build your combo',
    seasonsTitle: 'Seasonal Collections', seasonsText: 'Each season arrives in four colours, named after the myth of Narcissus.',
    featuredCovers: 'Featured covers', charmShowcase: 'Charm showcase', charmShowcaseText: 'Celestial, zodiac and seasonal. Attaches with a ring and fits every cover.',
    newArrivals: 'New arrivals', viewAll: 'View all',
    buildTitle: 'Choose your cover, add your charm.', buildText: 'Build your own combination, preview it instantly and ask us on WhatsApp in one tap.',
    setsBand: 'Sets with puzzle booklets', setsBandText: 'Sudoku, crossword and word search booklets are offered only in A5 cover sets.',
    instagram: 'Narkissos on Instagram', instagramSoon: 'Our Instagram account is coming here soon.',
    aboutTeaserTitle: 'Born from a reflection',
    filters: 'Filters', clearFilters: 'Clear', size: 'Size', color: 'Colour', material: 'Material', price: 'Price', theme: 'Theme', type: 'Type', season: 'Season', all: 'All',
    sort: 'Sort', sortDefault: 'Recommended', sortPriceAsc: 'Price: low to high', sortPriceDesc: 'Price: high to low', sortNew: 'Newest',
    results: 'products', noResults: 'No products match these filters.', minPrice: 'Min', maxPrice: 'Max',
    addFav: 'Add to favourites', removeFav: 'Remove from favourites', newBadge: 'New',
    stock: 'Availability', dimensions: 'Dimensions', colorsLabel: 'Colour', sizeSelect: 'Size',
    personalize: 'Personalisation (optional)', personalizeHint: 'Name or initials for the front cover', personalizeLetter: 'Your letter',
    orderWhatsapp: 'Order via WhatsApp', orderContact: 'Contact us to purchase',
    contactModalTitle: 'How shall we reach you?', contactModalText: 'Write to us on any channel and we’ll finalise your order together.',
    instagramDm: 'Send an Instagram DM', instagramDmSoon: 'Instagram (soon)', orFillForm: 'or fill in the form',
    matchingCharms: 'Charms that suit this cover', matchingCovers: 'Covers this charm suits', setContents: 'What’s in the set', youMayLike: 'You may also like',
    shareDetails: 'Details', care: 'Care', careText: 'Keep the leather away from direct sunlight and moisture. Nourish it a few times a year with a colourless leather cream.',
    shipping: 'Shipping & delivery', shippingText: 'Standard items ship within 1–3 business days, personalised items within 5–7 business days.',
    compatible: 'Fits every Narkissos cover · Attaches with a ring',
    booklet: 'Booklet', includedCharm: 'Charm', includedCover: 'Cover',
    favTitle: 'My favourites', favEmpty: 'No favourites yet. Tap the heart on any product you love.', favNote: 'Your favourites are stored in this browser.', favAskAll: 'Ask about all favourites on WhatsApp',
    searchTitle: 'Search', searchResultsFor: 'results for', searchEmpty: 'No results. Try a different word.',
    formName: 'Full name', formEmail: 'Email', formPhone: 'Phone (optional)', formProduct: 'Product of interest', formMessage: 'Your message', formSend: 'Send', formSendWa: 'Send via WhatsApp', formWa: 'Your message is ready in WhatsApp; tap send there to deliver it.', formSending: 'Sending…',
    formOk: 'Thank you! Your message has reached us and we’ll get back to you shortly.', formErr: 'The message could not be sent. Please try again or write to us on WhatsApp.',
    formKvkk: 'I have read the privacy notice on processing my personal data to answer my request.',
    cookieText: 'We use cookies that are necessary for the site to work. With your consent, Google Analytics cookies are also used for visit statistics.',
    cookieAccept: 'Accept', cookieReject: 'Necessary only', cookieMore: 'Cookie policy',
    footerTagline: 'Genuine leather planner covers and charms.', footerShop: 'Shop', footerHelp: 'Help', footerLegal: 'Legal', footerFollow: 'Follow',
    rights: 'All rights reserved.', priceNote: 'Prices include VAT.',
    waGreeting: 'Hello Narkissos! I’d like to ask about / order this product:',
    waGeneral: 'Hello Narkissos! I’d like some information.',
    buildStep1: 'Size', buildStep2: 'Cover & colour', buildStep3: 'Charms', buildStep4: 'Personalise',
    buildMax: 'You can add up to 3 charms.', buildTotal: 'Combo total', buildSummary: 'Your combo', buildPreview: 'Preview',
    buildWa: 'Ask about this combo on WhatsApp', buildReset: 'Reset', buildNoCharm: 'No charm added',
    notFound: 'The page you’re looking for has sunk beneath the water.', backHome: 'Back to home',
    breadcrumbHome: 'Home',
  },
} as const;

export type UIKey = keyof (typeof UI)['tr'];
export const t = (lang: Lang) => (key: UIKey): string => UI[lang][key] ?? UI.tr[key];

/** {tr,en} nesnesinden dile göre metin */
export const L = (obj: { tr: string; en: string } | undefined | null, lang: Lang) => (obj ? obj[lang] || obj.tr : '');
