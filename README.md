# ⚡ Gerai Kelistrikan

Marketplace afiliasi & panduan kelistrikan untuk Indonesia. Website **tidak menjual
langsung** — semua pembelian diarahkan via tautan afiliasi ke **Shopee, TikTok Shop,
Tokopedia, dan Bukalapak**, sambil membantu pengguna lewat banding harga, kalkulator
listrik, asisten AI, dan konten edukasi.

> Dibangun dengan Next.js 16 · TypeScript · Tailwind CSS v4 · Prisma · Claude AI.

## ✨ Fitur

- **Homepage premium** — hero, area Live Shopping (embed YouTube/TikTok/Shopee Live),
  kategori, produk trending & pilihan, preview kalkulator, artikel terbaru.
- **Katalog afiliasi** — pencarian, filter kategori, sorting; **banding harga lintas
  marketplace** di setiap produk dengan tombol beli terlacak.
- **Smart Shopping List** — daftar belanja + rekomendasi pembelian **termurah
  per-marketplace** + tombol **buka toko afiliasi** (checkout banyak item sekaligus →
  lindungi komisi).
- **Smart Product Finder** — kuis terpandu (daya VA, jumlah AC, pompa) → rekomendasi
  produk otomatis + link afiliasi.
- **Panel Admin** (`/admin`) — CRUD produk & **kelola link afiliasi**, analitik klik,
  terproteksi login.
- **6 Kalkulator listrik** — kW↔VA, ukuran kabel, sizing MCB, panel surya, beban listrik
  (interaktif), dengan tabel referensi & FAQ.
- **Asisten AI** — chat ahli listrik (Claude) yang merekomendasikan produk dari katalog;
  ada **fallback berbasis katalog** bila tanpa API key.
- **Banding produk** — adu spesifikasi, harga, & rating hingga 4 produk berdampingan.
- **Blog & SEO** — artikel + FAQ, JSON-LD (Product/FAQ/Article/Breadcrumb/Organization),
  sitemap & robots otomatis.
- **Wishlist & recently viewed** — tersimpan di perangkat (tanpa perlu akun).
- **Dark/Light mode**, mobile-first, anti-flash tema.
- **Keamanan**: CSP & security headers, proteksi open-redirect pada tautan afiliasi.

## 🚀 Mulai Cepat

```bash
npm install
cp .env.example .env         # isi ANTHROPIC_API_KEY, ID afiliasi, dll. (opsional)
npx prisma db push           # buat database SQLite (dev.db)
npm run dev                  # http://localhost:3000
```

Lalu **isi data awal** sekali (dari katalog mock bawaan):
- buka **`/admin`** (password default `admin`) → tombol **"Re-seed data"**, atau
- `curl -X POST "http://localhost:3000/api/admin/seed?key=seed"`

Situs membaca dari database (Prisma + SQLite). Edit produk & link afiliasi lewat
**Panel Admin** di `/admin`. Untuk PostgreSQL produksi, lihat
[docs/DATABASE.md](docs/DATABASE.md).

> Catatan Windows: hindari spasi pada path proyek (mis. gunakan `D:\geraikelistrikan-web`)
> agar tooling Node/Turbopack bekerja lancar.

## 📜 Skrip

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Build produksi |
| `npm start` | Jalankan hasil build |
| `npm run lint` | ESLint |
| `npx prisma studio` | GUI database (setelah migrasi) |

## ⚙️ Environment

Lihat [`.env.example`](.env.example). Yang penting:
- `ANTHROPIC_API_KEY` — aktifkan AI penuh (tanpa ini, asisten pakai fallback katalog).
- `NEXT_PUBLIC_AFF_*` — ID afiliasi tiap marketplace.
- `NEXT_PUBLIC_YT_LIVE_CHANNEL_ID` — embed livestream YouTube di hero.
- `DATABASE_URL` — SQLite (dev) / PostgreSQL (prod).

## 🧱 Struktur & Dokumentasi

```
src/app · src/components · src/lib · src/data · src/config · prisma · docs
```

- [Arsitektur](docs/ARCHITECTURE.md) — stack, rendering, folder, alur data.
- [Database](docs/DATABASE.md) — schema Prisma & migrasi SQLite→PostgreSQL.
- [Keamanan](docs/SECURITY.md) — CSP, headers, anti open-redirect, rencana hardening.
- [SEO](docs/SEO.md) — metadata, structured data, sitemap, performa.
- [Afiliasi](docs/AFFILIATE.md) — strategi pelacakan & konversi.
- [Design System](docs/DESIGN-SYSTEM.md) — token, warna, komponen.

## ☁️ Deployment

1. Push ke GitHub, import di **Vercel**.
2. Set environment variables (Production).
3. Untuk DB: ubah provider Prisma ke `postgresql`, `npx prisma migrate deploy`.
4. Letakkan **Cloudflare** di depan untuk CDN/WAF (lihat [SECURITY](docs/SECURITY.md)).

## 🛠️ Panel Admin (`/admin`)

Login: **`ikhsanabukenzie`** / **`@Ikhsan09`** (ubah via `ADMIN_USERNAME`/`ADMIN_PASSWORD`).

- **Login user** terproteksi: password di-hash (scrypt), sesi cookie HMAC, rate-limit.
- **Dashboard**: statistik + **analitik klik afiliasi** per marketplace.
- **CRUD produk** + **foto & video** (unggah file atau URL) + **kelola link afiliasi** tiap marketplace.
- **CRUD kategori & artikel**.
- **Pengaturan Live** (`/admin/pengaturan`): atur area Live Shopping di homepage.
- **Pengaturan Footer** (`/admin/footer`): deskripsi, disclosure, email, tautan sosial.
- Tombol **Re-seed** untuk mengisi ulang dari katalog mock.

## 🗺️ Roadmap lanjutan

- NextAuth/OAuth penuh (model `User`/`Account`/`Session` siap).
- Upload media ke storage cloud (R2/S3/UploadThing) untuk produksi (lokal: `/public/uploads`).
- Rate limiting berbasis Redis + reCAPTCHA pada form; CSP berbasis nonce.

## ⚖️ Disclaimer

Gerai Kelistrikan adalah platform afiliasi; pembelian terjadi di marketplace mitra.
Hasil kalkulator bersifat estimasi — selalu konsultasikan instalasi dengan teknisi
bersertifikat.
