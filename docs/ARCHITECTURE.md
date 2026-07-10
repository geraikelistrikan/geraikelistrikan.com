# Arsitektur — Gerai Kelistrikan

## Ringkasan

Website afiliasi kelistrikan: **tidak menjual langsung**, semua pembelian diarahkan
(via tautan afiliasi terlacak) ke Shopee, TikTok Shop, Tokopedia, dan Bukalapak.

## Tech Stack

| Lapisan | Teknologi |
|--------|-----------|
| Framework | Next.js 16 (App Router, RSC) + TypeScript |
| Styling | Tailwind CSS v4 (CSS-first, design tokens) |
| State (client) | Zustand + localStorage (wishlist, daftar belanja, recently viewed) |
| Database (desain) | Prisma 6 — SQLite (dev) → PostgreSQL (prod) |
| AI | Anthropic Claude (`/api/chat`) dengan fallback berbasis katalog |
| Ikon | lucide-react |
| Deploy | Vercel + Cloudflare (CDN/WAF) |

## Strategi Rendering

- **Server Components** untuk semua halaman konten (homepage, katalog, detail produk,
  kalkulator, blog) → HTML cepat, SEO optimal, JSON-LD ditanam di server.
- **Client Components** hanya untuk interaktivitas: header, theme toggle, kalkulator,
  chat AI, banding produk, wishlist/daftar belanja.
- `generateStaticParams` untuk produk, kalkulator, dan artikel → pre-render statis.

## Alur Data

```
data/ (mock, sumber kebenaran saat ini)
  ├─ products.ts ─┐
  ├─ categories.ts ├─→ Server Components → HTML + JSON-LD
  └─ articles.ts ─┘
lib/
  ├─ calculators.ts  (fungsi murni, teruji)
  ├─ affiliate.ts    (builder tautan + allowlist redirect)
  ├─ seo.ts          (metadata + JSON-LD)
  └─ store.ts        (Zustand, client)
app/api/
  ├─ go/route.ts     (klik afiliasi → log → redirect aman)
  └─ chat/route.ts   (Claude / fallback)
```

Saat DB diaktifkan: ganti pemanggilan `data/*` dengan query Prisma di Server Components
(struktur fungsi `getProduct`, `getProductsByCategory`, dst. sudah disiapkan untuk itu).

## Struktur Folder

```
src/
├─ app/
│  ├─ layout.tsx, page.tsx, globals.css
│  ├─ produk/            (katalog + [slug] detail)
│  ├─ kalkulator/        (index + [slug])
│  ├─ bandingkan/        (compare tool)
│  ├─ asisten-ai/        (chat AI)
│  ├─ blog/              (index + [slug])
│  ├─ wishlist/          (wishlist + smart shopping list)
│  ├─ api/{go,chat}/     (route handlers)
│  ├─ sitemap.ts, robots.ts, manifest.ts, icon.svg
├─ components/
│  ├─ ui/                (button, card, badge, breadcrumbs, section-heading)
│  ├─ layout/            (header, footer, theme-toggle)
│  ├─ home/              (hero, live-stream, category-grid, trust-bar, calculator-preview)
│  ├─ product/           (card, grid, price-table, wishlist/add-to-list, visual)
│  ├─ calculators/       (6 kalkulator + registry + calc-ui)
│  ├─ comparison/, ai/, blog/, wishlist/, seo/
│  └─ icon.tsx
├─ lib/                  (utils, calculators, affiliate, seo, store)
├─ data/                 (products, categories, articles)
├─ config/site.ts        (brand, nav, marketplace)
└─ types/index.ts
prisma/schema.prisma
docs/
```

Lihat juga: [DATABASE](DATABASE.md) · [SECURITY](SECURITY.md) · [SEO](SEO.md) ·
[AFFILIATE](AFFILIATE.md) · [DESIGN-SYSTEM](DESIGN-SYSTEM.md).
