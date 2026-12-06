# Narkissos – Ajanda Kılıfı & Charm Katalog Sitesi

Hakiki deri ajanda kılıfları ve charm’lar için iki dilli (TR / EN) katalog sitesi.
**Astro (statik)** ile üretilir, **GitHub Actions** ile derlenip **GitHub Pages**'te yayınlanır. Sunucu ve veritabanı gerekmez.
Sipariş akışı: WhatsApp (ürün bilgisi mesaja otomatik eklenir) + “Satın almak için iletişime geç” (Instagram DM + form).
İleride e-ticarete geçişe uygun kurgulanmıştır.

---

## 1. Proje planı

| Aşama | İçerik | Durum |
|---|---|---|
| 1. Tasarım sistemi | Renk tokenları (Beyaz %70 · Koyu yeşil %20 · Füme %10), tipografi, buton/chip/form bileşenleri, animasyonlar, logo (yazı + su yansıması) | ✅ |
| 2. Ana sayfa | Hero (su dalgası, nergis, yüzen kılıf), mevsim koleksiyonları, öne çıkan kılıflar, charm vitrini, kombin CTA, yeni gelenler, setler (ikincil), Instagram akışı | ✅ |
| 3. Listeler | Kılıflar / Charm’lar / Setler; boyut, mevsim, renk, malzeme, fiyat, tema, tür filtreleri + sıralama, URL’ye yazılan filtreler | ✅ |
| 4. Ürün detayı | Galeri (renk başına görsel), renk & boyut seçimi, kişiselleştirme, WhatsApp + iletişim butonları, “Bu kılıfa yakışan charm’lar”, set içeriği, Product schema | ✅ |
| 5. Ekstralar | Kendi Kombinini Oluştur (canlı önizleme), favoriler (tarayıcıda), arama, Hakkımızda, SSS, İletişim, KVKK / çerez / mesafeli satış, çerez onayı + Google Analytics, sitemap, robots, 404 | ✅ |
| 6. Yayın | GitHub Actions → GitHub Pages; ürünler `catalog.mjs`, fotoğraflar `public/urunler/` klasöründen | ✅ |
| Sonra | Gerçek fotoğraflar, logo, slogan, Instagram/Etsy/Shopier linkleri, alan adı, yasal metinlerin doldurulması, e-ticaret (sepet/ödeme) | ⏳ |

### Kararlar
- **Mevsim koleksiyonları** Narkissos mitinden adını alır: İlkbahar **Nergis**, Yaz **Yansıma**, Sonbahar **Eko**, Kış **Durgun Su**. Her biri 4 renk (bkz. `src/data/catalog.mjs`).
- **Açılış ürünleri:** 12 kılıf (4 mevsim × A5/A6/Pocket), 20 charm (gök cisimleri, burçlar, mevsimler, harf), 4 set (Set-1 … Set-4).
- **Ürün görselleri:** Gerçek fotoğraflar `public/urunler/{slug}/` klasöründen okunur ve sitenin her yerinde (kartlar, ürün sayfası, ana sayfa, Kombin önizlemesi) kullanılır. Fotoğrafı olmayan ürünlerde geçici olarak çizim görünür. Louise Carmen görselleri yalnızca yerel demo içindir (`DEMO_PHOTOS=1` + `npm run dev`); git'e girmez ve canlı derlemeye asla dahil edilmez.
- **Yazı tipi:** “American Spirit” dosyası gelene kadar **Jost** (modern, geometrik) kullanılıyor; vurgu/başlık süslemelerinde **Cormorant Garamond** italik. Bkz. [Yazı tipini eklemek](#7-american-spirit-yazı-tipini-eklemek).
- **Para birimi:** Fiyatlar TL ve USD olarak saklanır; ziyaretçi üst menüden TL ↔ USD geçer (tercih hatırlanır).
- **Dil:** Türkçe kök dizinde (`/kiliflar`), İngilizce `/en/` altında (`/en/covers`). Her sayfada `hreflang` etiketleri var.

---

## 2. Klasör yapısı

```
Narkissos/
├─ .github/workflows/deploy.yml   GitHub Actions: her push'ta derle → GitHub Pages'te yayınla
├─ astro.config.mjs               Astro ayarları (statik çıktı, site adresi, alt klasör)
├─ .env.example                   Yerel ayar şablonu → .env olarak kopyalayın
├─ scripts/
│  ├─ optimize-photos.mjs         Ürün fotoğraflarını 1200 px WebP'ye küçültür (npm run photos)
│  ├─ og-image.mjs                Sosyal medya paylaşım görselini üretir
│  └─ demo-photos.mjs             YALNIZCA YEREL DEMO görselleri (git'e girmez, yayına çıkmaz)
├─ public/
│  ├─ urunler/{ürün-slug}/        ← ÜRÜN FOTOĞRAFLARI BURAYA
│  └─ favicon.svg, og-default.png, fonts/
└─ src/
   ├─ data/catalog.mjs            ← ÜRÜN BİLGİLERİ BURADA (ad, fiyat, renk, stok…)
   ├─ lib/                        db.ts (ürün + fotoğraf okuma), i18n.ts (yollar, metinler),
   │                              shop.ts (fiyat, WhatsApp), art.ts (fotoğrafsız ürün çizimi)
   ├─ styles/global.css           Tasarım sistemi
   ├─ layouts/Base.astro
   ├─ components/                 Header, Footer, Logo, ProductCard, ProductArt, Price, FavButton,
   │                              ContactForm, ContactDialog, CookieBanner, Icon
   ├─ scripts/site.ts             Tarayıcı davranışları (favoriler, para birimi, form, çerez, GA…)
   ├─ views/                      Sayfa içerikleri (TR ve EN ortak)
   └─ pages/                      URL'ler (TR kökte, EN /en/ altında), sitemap.xml, robots.txt, 404
```

---

## 3. Yerelde çalıştırma

Gereksinim: **Node.js 22.23+**.

```powershell
npm install
```

```powershell
npm run dev
```

- Site: http://localhost:4321 · İngilizce: http://localhost:4321/en/
- Canlıdaki derlemeyi denemek için: `npm run build` ardından `npm run preview`.

---

## 4. Ürün ve fotoğraf ekleme – adım adım

Site statik olduğu için admin paneli ve veritabanı yoktur. Ürünler iki yerde tutulur ve
**GitHub'a push ettiğiniz anda site 1–2 dakika içinde kendini günceller.**
Bunu bilgisayarınızdan ya da doğrudan **github.com** üzerinden (dosyayı açıp ✏️ ile düzenleyerek) yapabilirsiniz.

### A) Fotoğraf eklemek
1. `public/urunler/` içinde ürünün **slug**'ı adında bir klasör açın.
   Slug, ürün adresinin son kısmıdır: `/urun/`**`nergis-a5-deri-ajanda-kilifi`**
2. Fotoğrafları `1.jpg`, `2.jpg`, `3.jpg` … diye adlandırıp içine koyun. Sıra dosya adına göredir; **1 kapak görselidir**.
3. **Kılıf ve setlerde:** ilk fotoğrafları **renk sırasıyla** koyun (1 = 1. renk, 2 = 2. renk …).
   Ürün sayfasında renk seçince doğru fotoğraf açılır; ana sayfa ve Kombin önizlemesi de bunu kullanır.
   Ek (detay) fotoğrafları renklerden sonra ekleyin.
4. Fotoğraflar büyükse küçültün: `npm run photos` (hepsini 1200 px WebP yapar, orijinali siler).
5. Commit + push. Fotoğrafı olmayan ürünlerde geçici olarak çizim gösterilir.

   github.com üzerinden: klasöre girin → **Add file → Upload files** → klasör adını yolda yazın
   (ör. `public/urunler/nergis-a5-deri-ajanda-kilifi/`) → fotoğrafları sürükleyin → **Commit changes**.

### B) Ürün bilgisi değiştirmek / yeni ürün eklemek
Tüm ürünler `src/data/catalog.mjs` dosyasındadır:
- **Kılıflar** mevsim × boyuttan otomatik üretilir (`covers()`); fiyatlar `PRICES`, açıklamalar `SIZE_DESC` ve `SEASONS` içinde.
- **Charm'lar** `CHARM_SEED` listesindedir. Yeni charm için listeye bir satır ekleyin:
  ```js
  { slug: 'ay-yildiz-kolye-ucu', type: 'kolye', theme: 'gok', icon: 'moon', tr: 'Ay Yıldız Kolye Ucu', en: 'Moon & Star Pendant', try: 420, usd: 13, isNew: true },
  ```
  `type`: kolye / atas / kalem / puskul / harf · `theme`: gok / burc / mevsim / kisisel · `featured: true` ana sayfa vitrininde öne alır.
- **Setler** `SET_SEED` listesindedir (mevsim, kitapçık türü, setteki charm).
- Bir ürünü gizlemek için ürün nesnesine `published: false` ekleyin.
- **Stok:** `stock` alanı — `in_stock`, `low_stock`, `preorder`, `out_of_stock`.

### C) İletişim formu
Sunucu olmadığı için form varsayılan olarak mesajı **WhatsApp'ta hazır açar**. Formların e-posta ile gelmesini isterseniz
ücretsiz bir form servisi (ör. Formspree) hesabı açıp verdiği adresi `PUBLIC_FORM_ENDPOINT` değişkenine girin.

---

## 5. Canlıya alma (GitHub Actions → GitHub Pages)

İlk kurulum (bir kez):
1. Kodu GitHub'a gönderin (dal adı **main** olmalı):
   ```powershell
   git branch -M main
   ```
   ```powershell
   git push -u origin main
   ```
2. GitHub'da depo → **Settings → Pages → Build and deployment → Source: GitHub Actions** seçin.
3. **Actions** sekmesinde “Siteyi yayınla” iş akışını izleyin. Bitince site şu adreste açılır:
   **https://smtardaa.github.io/narkissos/**
4. İsteğe bağlı ayarlar: **Settings → Secrets and variables → Actions → Variables** sekmesinden
   aşağıdaki tablodaki değişkenleri ekleyin (ör. `PUBLIC_INSTAGRAM`). Sonra Actions'tan iş akışını yeniden çalıştırın.

Sonrası: `main` dalına her push'ta site otomatik derlenip yayınlanır.

> **Not:** Ücretsiz GitHub planında Pages yalnızca **public** depolarda çalışır; özel (private) depoda Pages için ücretli plan gerekir.
> Pages'te yayınlanan site her durumda herkese açıktır.

**Kendi alan adınız:** Settings → Pages → *Custom domain* alanına alan adını yazın ve alan adı sağlayıcınızda DNS kaydını
GitHub'ın gösterdiği gibi ayarlayın. İş akışı adresi ve alt klasörü otomatik algılar; ek ayar gerekmez.

---

## 6. Ayarlar (yerelde .env, canlıda GitHub → Actions Variables)

| Değişken | Ne işe yarar |
|---|---|
| `PUBLIC_WHATSAPP` | WhatsApp numarası (ülke koduyla, boşluksuz). Varsayılan `905438840626` |
| `PUBLIC_INSTAGRAM` | Instagram profil linki. Boşken “Instagram yakında” gösterilir; doldurulunca DM butonu, footer ve Instagram bölümü aktifleşir |
| `PUBLIC_ETSY`, `PUBLIC_SHOPIER` | Doldurulunca footer ve İletişim sayfasında mağaza linkleri çıkar |
| `PUBLIC_GA_ID` | Google Analytics 4 ölçüm kimliği. Ziyaretçi çerez onayı verince yüklenir. WhatsApp tıklamaları ve form gönderimleri olay olarak ölçülür |
| `PUBLIC_USD_RATE` | Doluysa USD fiyatları TL fiyatından bu kurla hesaplanır; boşsa ürünlerdeki USD fiyatı kullanılır |
| `PUBLIC_FORM_ENDPOINT` | İsteğe bağlı form servisi adresi (Formspree vb.). Boşsa iletişim formu WhatsApp'ı açar |

---

## 7. “American Spirit” yazı tipini eklemek

1. Yazı tipinin web lisanslı `.woff2` dosyasını `public/fonts/american-spirit.woff2` olarak kopyalayın.
2. `src/styles/global.css` en üstteki `@font-face` bloğunun yorum işaretlerini kaldırın.
3. Logo için ayrı bir yazı tipi isterseniz `src/components/Logo.astro` içindeki `font-family` değerini değiştirin.

## 8. Logo, slogan ve metinler
- **Logo:** `src/components/Logo.astro` – şu an “NARKISSOS” yazısı ve su yansıması. Gerçek logo geldiğinde SVG’yi buraya koymanız yeterli.
- **Hakkımızda taslağı:** `src/views/About.astro`.
- **Arayüz metinleri (TR/EN):** `src/lib/i18n.ts`.
- **Yasal metinler:** `src/views/Legal.astro` – köşeli parantezli alanları (unvan, adres, vergi no, e-posta) doldurup bir hukukçuya kontrol ettirin.

## 9. Performans, SEO, erişilebilirlik notları
- Statik HTML, JS yalnızca etkileşimli parçalarda; görseller WebP + lazy-load; fontlar `display=swap`.
- Ürün sayfalarında **Product** + **BreadcrumbList**, SSS’de **FAQPage**, tüm sayfalarda **Organization** şeması; `og:` etiketleri ve `public/og-default.png`.
- Klavye ile gezinme (odak çerçeveleri, “İçeriğe geç” bağlantısı, galeri ok tuşları), `prefers-reduced-motion` desteği, AA kontrastlı metin renkleri.
- Lighthouse ölçümü için: `npm run build` ardından `npm run preview` → Chrome DevTools → Lighthouse (mobil).
