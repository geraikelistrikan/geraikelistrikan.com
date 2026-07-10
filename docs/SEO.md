# Strategi SEO — Gerai Kelistrikan

## Metadata
- `metadataBase` + helper `buildMetadata()` (`lib/seo.ts`) memastikan setiap halaman punya
  title, description, canonical, Open Graph, dan Twitter Card yang konsisten.
- Title absolut (tanpa template ganda) → tidak ada sufiks brand yang dobel.
- Bahasa `id`, locale `id_ID`.

## Structured Data (JSON-LD)
Dibuat di server, ditanam via komponen `<JsonLd>`:
- **Organization** & **WebSite** (+ SearchAction) — di root layout.
- **Product** + **AggregateOffer** + **AggregateRating** — di halaman detail produk.
- **BreadcrumbList** — produk, kategori, kalkulator, artikel.
- **ItemList** — homepage & katalog.
- **FAQPage** — halaman kalkulator & artikel ber-FAQ.
- **Article** — halaman blog.

## Crawl & Index
- `app/sitemap.ts` → `sitemap.xml` dinamis: rute statis + semua produk, kategori,
  kalkulator, dan artikel.
- `app/robots.ts` → `robots.txt` (allow `/`, disallow `/api/`, `/admin/`) + referensi sitemap.
- `app/manifest.ts` → PWA manifest; `icon.svg` sebagai favicon brand.
- **IndexNow** (`src/lib/indexnow.ts`): saat produk/artikel dibuat/diubah, URL di-ping ke
  Bing/Yandex/Seznam/Naver (env `INDEXNOW_KEY`, key di `/api/indexnow-key`). **Google tidak
  pakai IndexNow & ping sitemap-nya sudah dihentikan** → daftarkan `sitemap.xml` sekali di
  Google Search Console.

## Performa (Core Web Vitals)
- React Server Components → JS klien minimal.
- Anti-flash dark mode via script `beforeInteractive` (cegah CLS tema).
- `next/font` (Geist) self-host → tanpa request ke Google, cegah layout shift.
- Visual produk berbasis CSS/ikon (tanpa gambar eksternal) → LCP ringan & andal.
- `next/image` siap (AVIF/WebP) dengan `remotePatterns` CDN marketplace untuk foto asli.

## Internal Linking
- Breadcrumbs di seluruh halaman dalam.
- Cross-link: kalkulator → kategori produk terkait; produk → produk terkait;
  artikel → artikel lain; homepage → semua hub.

## OG image (sharing ke sosial/chat)
- **`app/opengraph-image.tsx`** — OG image dinamis (next/og / Satori) **sudah terpasang**.
  Berkat konvensi file Next, image ini otomatis dipakai sebagai OG/Twitter image untuk
  semua halaman (buildMetadata tidak menimpanya). Jadi saat artikel/produk dibagikan ke
  WhatsApp/Facebook/Telegram, muncul thumbnail + judul + brand.

## Checklist konten lanjutan
- [x] OG image dinamis (`opengraph-image.tsx`) — **selesai**.
- [x] Halaman kategori khusus `/kategori/[slug]` + merk `/merk/[slug]` — **selesai**.
- [ ] OG image **per-produk/artikel** (judul produk pada gambar) — opsional, peningkatan.
- [ ] Hreflang bila menambah bahasa.
