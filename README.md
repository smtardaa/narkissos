# Narkissos – Ajanda Kılıfı & Charm Katalog Sitesi

Hakiki deri ajanda kılıfları ve charm’lar için iki dilli (TR / EN) katalog sitesi.
**Astro (SSR) + Node.js + MySQL**, ürünler yerleşik **admin paneli** üzerinden yönetilir.
Sipariş akışı: WhatsApp (ürün bilgisi mesaja otomatik eklenir) + “Satın almak için iletişime geç” (Instagram DM + form).
İleride e-ticarete geçişe uygun kurgulanmıştır.

---

## 1. Proje planı

| Aşama | İçerik | Durum |
|---|---|---|
| 1. Tasarım sistemi | Renk tokenları (Beyaz %70 · Koyu yeşil %20 · Füme %10), tipografi, buton/chip/form bileşenleri, animasyonlar, logo (yazı + su yansıması) | ✅ |
| 2. Ana sayfa | Hero (su dalgası, nergis, yüzen kılıf), mevsim koleksiyonları, öne çıkan kılıflar, charm vitrini, kombin CTA, yeni gelenler, setler (ikincil), mit/hikâye, Instagram akışı | ✅ |
| 3. Listeler | Kılıflar / Charm’lar / Setler; boyut, mevsim, renk, malzeme, fiyat, tema, tür filtreleri + sıralama, URL’ye yazılan filtreler | ✅ |
| 4. Ürün detayı | Galeri (renk başına görsel), renk & boyut seçimi, kişiselleştirme, WhatsApp + iletişim butonları, “Bu kılıfa yakışan charm’lar”, set içeriği, Product schema | ✅ |
| 5. Ekstralar | Kendi Kombinini Oluştur (canlı önizleme), favoriler (tarayıcıda), arama, Hakkımızda, SSS, İletişim, KVKK / çerez / mesafeli satış, çerez onayı + Google Analytics, sitemap, robots, 404 | ✅ |
| 6. Yönetim | Admin girişi, ürün ekle/düzenle/sil, fotoğraf yükleme (otomatik WebP), mesaj kutusu | ✅ |
| Sonra | Gerçek fotoğraflar, logo, slogan, Instagram/Etsy/Shopier linkleri, alan adı, yasal metinlerin doldurulması, e-ticaret (sepet/ödeme) | ⏳ |

### Kararlar
- **Mevsim koleksiyonları** Narkissos mitinden adını alır: İlkbahar **Nergis**, Yaz **Yansıma**, Sonbahar **Eko**, Kış **Durgun Su**. Her biri 4 renk (bkz. `src/data/catalog.mjs`).
- **Açılış ürünleri:** 12 kılıf (4 mevsim × A5/A6/Pocket), 20 charm (gök cisimleri, burçlar, mevsimler, harf), 4 set (Set-1 … Set-4).
- **Ürün görselleri:** Louise Carmen fotoğrafları başka bir markanın telif hakkı korumalı görselleri olduğu için siteye konmadı. Bunun yerine her ürün için koda gömülü, markaya uygun **vektör çizimler** üretiliyor (doğru renk, boyut oranı, deri ip, charm). Admin panelden fotoğraf yüklediğiniz anda çizimin yerini fotoğraf alır.
- **Yazı tipi:** “American Spirit” dosyası gelene kadar **Jost** (modern, geometrik) kullanılıyor; vurgu/başlık süslemelerinde **Cormorant Garamond** italik. Bkz. [Yazı tipini eklemek](#7-american-spirit-yazı-tipini-eklemek).
- **Para birimi:** Fiyatlar TL ve USD olarak saklanır; ziyaretçi üst menüden TL ↔ USD geçer (tercih hatırlanır).
- **Dil:** Türkçe kök dizinde (`/kiliflar`), İngilizce `/en/` altında (`/en/covers`). Her sayfada `hreflang` etiketleri var.

---

## 2. Klasör yapısı

```
Narkissos/
├─ astro.config.mjs          Astro ayarları (SSR, Node adaptörü, site adresi)
├─ .env.example              Ortam değişkenleri şablonu → .env olarak kopyalayın
├─ db/
│  └─ schema.sql             MySQL tabloları (products, messages)
├─ scripts/
│  ├─ db-setup.mjs           Tabloları kurar + açılış ürünlerini yükler
│  ├─ hash-password.mjs      Admin şifresi karması üretir
│  └─ og-image.mjs           Sosyal medya paylaşım görselini üretir
├─ public/                   Statik dosyalar (favicon, og-default.png, fonts/)
├─ uploads/                  Admin panelden yüklenen ürün fotoğrafları (git’e girmez)
├─ data/db.json              Yerel geliştirme veritabanı (MySQL yokken otomatik oluşur)
└─ src/
   ├─ data/catalog.mjs       Mevsimler, renkler, boyutlar, temalar + açılış ürünleri (seed)
   ├─ lib/
   │  ├─ db.ts               Veri katmanı (MySQL ↔ yerel JSON, aynı arayüz)
   │  ├─ i18n.ts             Dil yolları + tüm arayüz metinleri (TR/EN)
   │  ├─ shop.ts             Fiyat, WhatsApp linki, öneri algoritmaları
   │  ├─ art.ts              Ürün çizimleri (SVG) – sunucu ve tarayıcıda ortak
   │  ├─ auth.ts             Admin oturumu (scrypt + imzalı çerez)
   │  └─ admin-product.ts    Admin form doğrulama + fotoğraf kaydetme (WebP)
   ├─ middleware.ts          /admin koruması + güvenlik başlıkları
   ├─ styles/global.css      Tasarım sistemi (tokenlar, bileşenler, animasyonlar)
   ├─ layouts/               Base.astro (site), Admin.astro (panel)
   ├─ components/            Header, Footer, Logo, ProductCard, ProductArt, Price, FavButton,
   │                         ContactForm, ContactDialog, CookieBanner, AdminProductForm, Icon
   ├─ scripts/site.ts        Tarayıcı davranışları (favoriler, para birimi, menü, çerez, GA…)
   ├─ views/                 Sayfa içerikleri (her biri TR ve EN için ortak)
   │                         Home, Listing, ProductDetail, Build, Favorites, Search,
   │                         About, Faq, Contact, Legal
   └─ pages/                 URL’ler – ince sarmalayıcılar
      ├─ index.astro, kiliflar, charmlar, setler, urun/[slug], kombin, favoriler, arama,
      │  hakkimizda, sss, iletisim, kvkk, cerez-politikasi, mesafeli-satis-sozlesmesi, 404
      ├─ en/                 İngilizce karşılıkları (covers, charms, sets, product/[slug] …)
      ├─ admin/              giris, index (ürün listesi), urun/yeni, urun/[id], mesajlar, cikis
      ├─ api/contact.ts      İletişim formu
      ├─ uploads/[...path]   Yüklenen fotoğrafları sunar
      ├─ sitemap.xml.ts      Dinamik site haritası (TR+EN, hreflang)
      └─ robots.txt.ts
```

---

## 3. Yerelde çalıştırma

Gereksinim: **Node.js 22.23+** (MySQL **gerekmez**).

```powershell
npm install
npm run dev
```

- Site: http://localhost:4321 · İngilizce: http://localhost:4321/en/
- Admin: http://localhost:4321/admin → yerelde kullanıcı **admin**, şifre **narkissos**
  (bu varsayılan şifre yalnızca geliştirme modunda çalışır; canlıda `.env` şarttır).

`DB_HOST` tanımlı değilse site, ilk açılışta açılış ürünleriyle `data/db.json` dosyasını oluşturur ve onu kullanır. Admin panelde yaptığınız değişiklikler bu dosyaya yazılır.

---

## 4. Ürün ekleme – adım adım

### A) Admin panelden (önerilen)

1. `https://alanadiniz.com/admin` adresine gidin ve giriş yapın.
2. Sağ üstten **“+ Yeni ürün”**e tıklayın.
3. **Temel bilgiler**
   - **Kategori:** Ajanda Kılıfı / Charm / Set. (Seçime göre ilgili alanlar açılır.)
   - **Boyut:** Kılıf ve setlerde A5, A6 veya Pocket.
   - **Malzeme:** Kılıflarda “Hakiki Deri”; charm’larda pirinç/gümüş/ipek.
   - **Ad (TR)** zorunlu, **Ad (EN)** İngilizce sayfada görünür.
   - **URL (slug):** boş bırakın, addan otomatik üretilir (ör. `nergis-a5-deri-ajanda-kilifi`).
   - **Açıklama (TR / EN).**
4. **Renkler**
   - Kılıflar için bir **mevsim paleti butonuna** (ör. “Kış · Durgun Su”) tıklayın; 4 renk ve mevsim otomatik dolar.
   - Ya da **“+ Renk ekle”** ile renk kutusundan tonu seçip TR/EN adını yazın.
5. **Görseller**
   - “Yeni görsel ekle”den bir veya birden fazla fotoğraf seçin (beyaz fon, dikey ~1000×1200 px önerilir).
   - Görseller otomatik olarak küçültülür ve **WebP**’ye çevrilir.
   - Mevcut görsellerde **“Tut”** işaretini kaldırırsanız görsel silinir; **“Sıra”** ile ilk görseli (kapak) belirlersiniz.
6. **Fiyat & stok** – TL fiyatı (zorunlu), USD fiyatı, stok durumu (Stokta / Son birkaç adet / Sipariş üzerine / Tükendi).
   - **Sitede yayında:** işareti kaldırırsanız ürün gizlenir ama silinmez.
   - **Öne çıkan:** ana sayfadaki “Öne çıkan kılıflar” ve charm vitrininde önce gösterilir.
   - **“Yeni” etiketi:** kartta “Yeni” rozeti + ana sayfada “Yeni gelenler”.
   - **Sıralama:** küçük sayı listede önce gelir.
7. **Sınıflandırma**
   - **Mevsim:** filtreler ve “Bu kılıfa yakışan charm’lar” önerisi için kullanılır.
   - **Tema** (charm): Gök cisimleri / Burçlar / Mevsimler / Kişisel.
   - **Charm türü** ve **çizim simgesi** (fotoğraf yokken gösterilecek çizim).
   - **Set için:** kitapçık türü (sudoku / çengel / kelime avı) ve setteki charm.
8. **Kaydet.** Ürün anında sitede görünür (“Sitede gör ↗” ile kontrol edin).

**Düzenleme:** Ürün listesinde **Düzenle** → değiştirin → Kaydet.
**Silme:** Düzenleme sayfasının altındaki **“Kalıcı olarak sil”** (fotoğrafları da siler). Geçici kaldırmak için “Sitede yayında” işaretini kaldırın.
**Mesajlar:** İletişim formundan gelenler **Mesajlar** sekmesinde; okundu işaretleyebilir, WhatsApp’tan yanıtlayabilirsiniz.

### B) Toplu ilk yükleme (geliştirici)
Açılış ürünleri `src/data/catalog.mjs` içindedir. Bu dosyayı düzenleyip:
```powershell
npm run db:setup -- --force
```
komutu MySQL’deki ürünleri silip listeyi yeniden yükler (**dikkat:** admin panelde yapılan ürün değişiklikleri silinir).

### Yeni mevsim rengi / tema eklemek
Mevsim paletleri, temalar, charm türleri ve kitapçık türleri `src/data/catalog.mjs` dosyasındaki sözlüklerdedir. Yeni bir **tema** veya **tür** eklerseniz `db/schema.sql` içindeki ilgili `ENUM` listesine de ekleyip MySQL’de `ALTER TABLE` çalıştırın.

---

## 5. Canlıya alma (Hostinger – Node.js)

> Hostinger’ın **Node.js uygulaması** destekleyen bir planı gerekir (Business / Cloud veya VPS).

1. **Veritabanı:** hPanel → *Veritabanları → MySQL* → yeni veritabanı + kullanıcı oluşturun.
2. **.env:** `.env.example` dosyasını `.env` olarak kopyalayıp doldurun:
   ```powershell
   npm run admin:hash -- "güçlü-bir-şifre"
   ```
   çıktısındaki `ADMIN_PASSWORD_HASH` ve `SESSION_SECRET` satırlarını `.env`’e yapıştırın. `DB_*`, `SITE_URL`, `PUBLIC_GA_ID` alanlarını doldurun.
3. **Kurulum:** sunucuda proje klasöründe
   ```powershell
   npm install
   npm run db:setup
   npm run build
   ```
4. **Başlatma:** hPanel → *Node.js* → uygulama giriş dosyası **`dist/server/entry.mjs`** (ya da `npm start`). `PORT` değişkenini Hostinger verir.
5. **Kalıcı klasörler:** `uploads/` klasörü yüklenen fotoğrafları tutar; yeniden dağıtımda silinmemesine dikkat edin (yedekleyin).
6. Alan adı bağlandığında `.env` → `SITE_URL=https://alanadiniz.com` yapıp yeniden derleyin. Google Search Console’a `https://alanadiniz.com/sitemap.xml` adresini ekleyin.

---

## 6. Sonradan eklenecekler için ayarlar (.env)

| Değişken | Ne işe yarar |
|---|---|
| `PUBLIC_WHATSAPP` | WhatsApp numarası (ülke koduyla, boşluksuz). Varsayılan `905438840626` |
| `PUBLIC_INSTAGRAM` | Instagram profil linki. Boşken “Instagram yakında” gösterilir; doldurulunca DM butonu, footer ve Instagram bölümü aktifleşir |
| `PUBLIC_ETSY`, `PUBLIC_SHOPIER` | Doldurulunca footer ve İletişim sayfasında mağaza linkleri çıkar |
| `PUBLIC_GA_ID` | Google Analytics 4 ölçüm kimliği. Ziyaretçi çerez onayı verince yüklenir. WhatsApp tıklamaları ve form gönderimleri olay olarak ölçülür |
| `PUBLIC_USD_RATE` | Doluysa USD fiyatları TL fiyatından bu kurla hesaplanır; boşsa ürünlerdeki USD fiyatı kullanılır |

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
- Sunucu tarafı render, JS yalnızca etkileşimli parçalarda; görseller WebP + lazy-load; fontlar `display=swap`.
- Ürün sayfalarında **Product** + **BreadcrumbList**, SSS’de **FAQPage**, tüm sayfalarda **Organization** şeması; `og:` etiketleri ve `public/og-default.png`.
- Klavye ile gezinme (odak çerçeveleri, “İçeriğe geç” bağlantısı, galeri ok tuşları), `prefers-reduced-motion` desteği, AA kontrastlı metin renkleri.
- Lighthouse ölçümü için: `npm run build && npm start` → Chrome DevTools → Lighthouse (mobil).
