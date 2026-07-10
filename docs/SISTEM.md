# Ikhtisar Sistem — Gerai Kelistrikan

Dokumen ini menjelaskan **seluruh sistem yang sudah dibangun** (termasuk update
terbaru) agar mudah direview: apa yang sudah ada, apa yang butuh konfigurasi
eksternal (kunci/akun), dan apa yang masih perlu Anda putuskan/tambahkan.

> Riwayat perubahan terbaru ada di **`docs/CHANGELOG.md`**.

---

## 1. Model bisnis

**Marketplace afiliasi** produk kelistrikan. Situs **tidak menjual langsung** (saat
ini) — setiap tombol beli mengarah ke **Shopee / TikTok Shop / Tokopedia / Bukalapak**,
dan Anda memperoleh **komisi afiliasi**. Strategi kunci: tautan diarahkan ke
**etalase/koleksi toko** (bukan satu produk), termasuk dari **Project Builder** yang
mengelompokkan kebutuhan satu proyek → checkout satu toko → melindungi komisi multi-item.

Selain itu sudah ada **fondasi penjualan langsung** yang **dorman** (lihat §8) —
siap dinyalakan bila kelak Anda punya stok, gateway, dan izin usaha.

## 2. Teknologi

| Lapis | Pilihan |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4 (mode gelap berbasis kelas) |
| Database | Prisma 6 + SQLite (dev) → **PostgreSQL** untuk produksi |
| State klien | Zustand (localStorage) — wishlist, daftar belanja, baru dilihat |
| Auth admin | Kredensial sendiri: scrypt + cookie sesi ber-HMAC (tanpa library) |
| AI | Claude (Anthropic) — opsional, fallback otomatis |
| Email | Resend (opsional) |
| Rate limit | In-memory → **Upstash Redis** (opsional, multi-instance) |
| Monitoring | **Sentry** (opsional, env-gated) |
| Anti-spam | **Cloudflare Turnstile** / reCAPTCHA (opsional) |
| Hosting target | Vercel + Vercel Cron |

## 3. Fitur publik (untuk pengunjung)

- **Beranda**: hero, Live Shopping (embed YouTube), produk pilihan & trending, kategori.
- **Katalog produk** `/produk`: filter, urutkan, pencarian. Kartu produk menampilkan
  **harga indikatif** + penanda bila harga sudah usang.
- **Detail produk** `/produk/[slug]`: galeri foto/video, spesifikasi, **banding harga
  lintas marketplace** (urut termurah), **badge "Harga indikatif" + tanggal pembaruan +
  peringatan bila usang**, **Ulasan Singkat** (pros/kontra/cocok-untuk — otomatis/AI),
  ulasan pengguna, **alert turun harga** (email).
- **Kategori** `/kategori/[slug]` & **Merk** `/merk/[slug]` — halaman SEO terindeks.
- **6 Kalkulator listrik** `/kalkulator`: kW↔VA, ukuran kabel, sizing MCB, panel surya,
  beban listrik. (Konvensi PLN: 5500 VA → 25 A → kabel 2,5 mm².)
- **Project Builder** `/rekomendasi` — input daya/AC/pompa/lampu/stopkontak →
  **daftar belanja lengkap berjumlah** (MCB, kabel, proteksi, dst.) + ukuran proteksi
  utama + estimasi biaya + **CTA belanja satu toko** (afiliasi).
- **SLO Assistant** `/slo` — panduan Sertifikat Laik Operasi (grounding, MCB, kabel,
  uji isolasi/megger, **NIDI**) + kalkulator kebutuhan + produk pendukung.
- **PLN Assistant** `/pln` — panduan Tambah Daya / Pasang Baru / Migrasi Prabayar +
  produk terkait.
- **Asisten AI** `/asisten-ai` — tanya jawab; **sudah catalog-grounded** (katalog penuh
  dimasukkan ke prompt + validasi slug; fallback kata kunci tanpa API key).
- **Bandingkan** `/bandingkan` — adu spesifikasi & harga berdampingan.
- **Blog & Panduan** `/blog` — artikel edukasi (SEO, FAQ schema).
- **Video Kelistrikan** `/video` — galeri video review/panduan (produk ber-`videoUrl`).
- **Request Produk** `/request-produk` — pengunjung kirim produk yang dicari (sinyal permintaan
  pasar + ide konten).
- **Panduan Gratis** `/panduan-gratis` — eBook PDF "Instalasi Rumah Aman" (email → unduh;
  lead capture ke `NewsletterSubscriber`).
- **Cari Teknisi** `/jasa` — direktori jasa teknisi (10 layanan) → `/jasa/[layanan]` dengan
  kontak **WhatsApp**; teknisi mendaftar di `/jasa/daftar` (dimoderasi admin).
- **Wishlist & Daftar Belanja** `/wishlist` — tersimpan di perangkat.
- **Halaman legal**: Tentang, Disclaimer Afiliasi, Kebijakan Privasi, Syarat &
  Ketentuan (sudah disesuaikan untuk mengakomodasi mode toko).
- **PWA**: bisa dipasang ke layar utama (manifest + service worker); tombol **"Pasang
  Aplikasi"** di footer (muncul saat browser mendukung).
- **SEO teknis**: sitemap, robots, manifest, Open Graph image dinamis, JSON-LD,
  **IndexNow** (Bing/Yandex saat konten baru), GA4 + banner cookie-consent.

## 4. Mesin afiliasi

- **Pelacakan**: setiap tautan keluar diberi tag afiliasi + UTM + sub-id
  (`src/lib/affiliate.ts`), via pengalih aman `/api/go` yang mencatat klik.
- **Allowlist redirect** — hanya host marketplace yang diizinkan (anti open-redirect).
- **Etalase toko** per marketplace (env `NEXT_PUBLIC_STORE_*`) untuk basket 1-checkout;
  Project Builder memakai `storeTrackedHref(m, "proyek")`.

## 5. Harga & kesegaran (semi-otomatis)

> Penarikan harga **otomatis dari marketplace tidak dilakukan** (scraping melanggar
> ToS & rapuh). Sistem dibuat **semi-otomatis** + transparan.

- Harga ditampilkan sebagai **indikatif** dengan tanggal pembaruan; harga final selalu
  mengikuti marketplace (disebut jelas ke pengunjung).
- **Indikator usang**: harga > **7 hari** ditandai di kartu & halaman produk (`STALE_DAYS`
  di `src/lib/price-source.ts` + `isStale`).
- **`/admin/harga`** — daftar kesegaran (terlama dulu), **update massal**
  (`slug | marketplace | harga`), tombol **Konfirmasi** (re-stamp kesegaran).
- **Cron `/api/cron/price-check`** (CRON_SECRET) — email admin daftar harga usang
  (harian, di `vercel.json`) + **banner peringatan** di dashboard admin.
- **Seam `price-source.ts`** — titik colok bila kelak ada API afiliasi/feed resmi.

## 6. Panel admin (`/admin`)

Peran **admin** (penuh) & **editor** (produk/ulasan):

- **Produk**: tambah/edit/hapus, unggah foto (**otomatis dikompres ke WebP di browser**) +
  URL + video, spesifikasi, tag, harga & link afiliasi per marketplace, **auto-slug**
  anti-bentrok, section **"Jual Langsung (Opsional)"**, tombol **✨ Generate Ulasan AI**.
- **Impor produk massal** CSV (`/admin/produk/impor`).
- **Kategori** & **Artikel/Blog**: CRUD.
- **Ulasan**: moderasi (setujui/hapus).
- **Harga & Kesegaran** (`/admin/harga`): pantau & update harga massal + daftar **link
  afiliasi bermasalah** (dari cron mingguan `/api/cron/link-check`).
- **Permintaan Produk** (`/admin/permintaan`): kelola produk yang diminta pengunjung.
- **Teknisi** (`/admin/teknisi`): moderasi pendaftaran teknisi (setujui/tolak/unggulan/hapus).
- **Pesanan & Mode Toko** (`/admin/pesanan`): sakelar penjualan langsung + daftar pesanan.
- **Pengaturan Live** (`/admin/pengaturan`), **Footer** (`/admin/footer` + nomor WhatsApp),
  **Pengguna** (`/admin/pengguna`), **Log Audit** (`/admin/log`), **Re-seed**.
- **Backup & Export** (`/admin/backup`): download backup JSON penuh + export CSV per tabel
  (`/api/admin/export`, auth-gated).
- **Trash** (`/admin/trash`): produk dihapus = **soft-delete** (`deletedAt`), bisa dipulihkan;
  hapus permanen khusus admin. Semua query publik/admin mengecualikan item terhapus.
- **Dashboard**: analitik klik (hari/7h/30h, per-marketplace, produk terlaris), **Status
  Sistem** (health check env/DB), **pencarian produk**, banner harga usang.

## 7. Keamanan

- Login kredensial: **scrypt** + `timingSafeEqual`; sesi = **cookie HMAC** httpOnly
  (`secure` di produksi). Butuh `AUTH_SECRET`. Gerbang `/admin/*` di `src/proxy.ts`;
  mutasi dijaga `requireAdmin()`/`requireStaff()`.
- **Rate limiting** (login 5/5mnt, chat 20/mnt, dll.) — kini **async**, backend
  **Upstash Redis** bila `UPSTASH_REDIS_REST_URL/TOKEN` diset (aman lintas instance),
  fallback memori.
- **Anti-spam**: **Cloudflare Turnstile** (utama) atau reCAPTCHA — widget `<Captcha>`
  di form newsletter & price-alert; verifikasi server `verifyCaptcha`. Env-gated.
- **Error monitoring**: **Sentry** via `src/lib/monitoring.ts` + `instrumentation.ts`
  (`onRequestError`) bila `SENTRY_DSN` diset; selain itu log konsol.
- **Header keamanan** (CSP dll.), **allowlist redirect**, **honeypot**, endpoint
  sensitif berkunci (`SEED_KEY`, `CRON_SECRET`). **Audit log** mencatat aktor + aksi +
  **IP/perangkat/negara** (`/admin/log`). Detail: `docs/SECURITY.md`.

## 8. Fondasi penjualan langsung (DORMAN)

Terpasang tapi **OFF** default — detail di **`docs/COMMERCE.md`**. Model DB
`Order`/`OrderItem`/`Payment` + field jual-langsung pada produk, sakelar **Mode Toko**,
panel pesanan, abstraksi payment provider (siap colok Midtrans/Xendit). **Ditunda**:
UI keranjang/checkout + integrasi gateway nyata.

## 9. Model data (tabel utama)

Katalog: `Category`, `Product` (+`saleMode/directPrice/stock/weightGram/sku/aiInsight`),
`ProductSpec`, `ProductImage`, `ProductTag`, `PriceOffer`, `Review`. Koleksi: `User`,
`WishlistItem`, `ShoppingListItem`, `SavedComparison`, `RecentlyViewed`. Konten:
`Article`, `ArticleTag`, `Faq`. Analitik & permintaan: `AffiliateClick`, `PageView`,
`NewsletterSubscriber` (+`source`), `PriceAlert`, `ProductRequest`, `LinkCheck`. Jasa:
`Technician`, `TechnicianService`. Sistem: `Setting`, `AuditLog`. Commerce (dorman):
`Order`, `OrderItem`, `Payment`.

## 10. Konfigurasi (variabel lingkungan)

Lihat `.env.example`. Tanpa kunci, fitur terkait **mati dengan aman** (fallback):

| Var | Untuk | Wajib? |
| --- | --- | --- |
| `DATABASE_URL` | Database | Ya |
| `AUTH_SECRET` | Keamanan sesi admin | **Ya (produksi)** |
| `SEED_KEY` | Proteksi endpoint seed | **Ya (produksi)** |
| `NEXT_PUBLIC_AFF_*` / `NEXT_PUBLIC_STORE_*` | ID & etalase afiliasi | untuk komisi |
| `ANTHROPIC_API_KEY` | Asisten AI + Ulasan AI | opsional |
| `NEXT_PUBLIC_GA_ID` | Google Analytics | opsional |
| `RESEND_API_KEY` + `CRON_SECRET` | Email, alert & cek harga | opsional |
| `UPSTASH_REDIS_REST_URL/TOKEN` | Rate limit lintas instance | opsional |
| `SENTRY_DSN` | Monitoring error | opsional |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` | Anti-spam | opsional |
| `PAYMENT_PROVIDER` + kunci gateway | Penjualan langsung | nanti |

---

## 11. Yang masih perlu Anda lengkapi / putuskan

**A. Go-live afiliasi (prioritas):**
1. Daftar program afiliasi 4 marketplace → isi `NEXT_PUBLIC_AFF_*` & `NEXT_PUBLIC_STORE_*`.
2. **Deploy**: SQLite → **PostgreSQL** (ubah provider Prisma) + Vercel; set `AUTH_SECRET`
   & `SEED_KEY` kuat; **ganti password admin default**.
3. Isi **katalog asli** (produk + foto + link) menggantikan data contoh.
4. Arahkan domain geraikelistrikan.com ke Vercel.

**B. Konten & kepercayaan:** artikel blog asli, data badan usaha di footer/legal, akun
sosial + channel Live Shopping, tambahkan `videoUrl` produk untuk mengisi `/video`.

**C. Aktivasi opsional (tinggal isi kunci):** `ANTHROPIC_API_KEY` (AI), `RESEND_API_KEY`
(email), `NEXT_PUBLIC_GA_ID`, **Upstash Redis**, **Sentry**, **Turnstile**.

**D. Keputusan besar (belum dibangun):** sistem **akun user publik** + **dashboard
repeat-visitor** + **forum komunitas** (butuh auth publik); **WhatsApp broadcast**
(butuh WA Business API); **penjualan langsung** penuh (lihat COMMERCE.md).

**Tidak disarankan:** scraping harga live dari marketplace (langgar ToS) — gunakan alur
semi-otomatis (§5) atau API afiliasi resmi via seam `price-source.ts`.

---

### Catatan teknis
- Dev: `npm run dev` → buka `/admin` (user `ikhsanabukenzie`). Produksi: `npm run build && npm start`.
- Status: **build bersih, lint bersih, seluruh route 200**.
- Dokumen terkait: `CHANGELOG.md`, `COMMERCE.md`, `SECURITY.md`, `DATABASE.md`, `AFFILIATE.md`, `SEO.md`, `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`.
