# Changelog — Gerai Kelistrikan

Catatan perubahan besar. Detail menyeluruh ada di `docs/SISTEM.md`.

## Update Juni 2026 (terbaru)

Semua fitur baru **env-gated** (aman tanpa kunci) dan sudah lulus **build + lint + uji
runtime**. Situs tetap **afiliasi-first**.

### 📈 Pre-deploy: analitik, konversi & UI
- **Dashboard analitik afiliasi** diperluas: klik **hari ini / 7 hari / 30 hari**
  (di samping total, per-marketplace, dan produk paling diklik yang sudah ada).
- **Event GA4 `affiliate_click`** — `AffiliateTracker` (delegated click) mengirim
  `{marketplace, product}` ke GA4 tiap tautan afiliasi diklik (aktif bila GA menyala).
- **Tombol mengambang WhatsApp** — admin-editable (Setting `whatsapp_number` di
  `/admin/footer`); tampil hanya bila nomor diisi.
- **Hero diperbarui**: "Marketplace Produk Kelistrikan Terlengkap Indonesia" + subjudul
  banding 4 marketplace.
- **Dokumentasi**: SEO.md (OG image & kategori ditandai selesai), SECURITY.md
  (generate `AUTH_SECRET`/`SEED_KEY` via `openssl rand -base64 64`), DATABASE.md
  (backup otomatis Neon/Supabase). OG image dinamis dikonfirmasi **sudah ada**.

### 🧑‍🔧 Cari Teknisi (direktori jasa) — sumber pendapatan baru
- **Direktori teknisi** publik `/jasa` (10 layanan: instalasi rumah, pasang/tambah daya PLN,
  home charging, grounding, SLO, panel surya, penangkal petir, industri, genset) →
  `/jasa/[layanan]` daftar teknisi + **kontak WhatsApp** langsung (pesan ter-isi).
- **Pendaftaran teknisi** `/jasa/daftar` (nama, WA, kota, pengalaman, pilih layanan) →
  `/api/technician-register` (rate-limit + honeypot + captcha) → status **pending**.
- **Moderasi admin** `/admin/teknisi`: setujui/tolak, jadikan **unggulan**, hapus. Hanya
  teknisi **disetujui** tampil publik (verified: pending tersembunyi → approved muncul).
- Models `Technician` + `TechnicianService`. Di nav utama + footer + sitemap.
  Monetisasi nanti: listing unggulan berbayar / fee per-lead (hook `featured` sudah ada).

### ⚡ Gambar, IndexNow & cek link
- **#7 Kompresi gambar (client-side)** — foto admin dikompres + resize ke WebP (maks 1600px)
  di browser via canvas sebelum upload (terverifikasi: PNG 99KB → WebP 6KB, −94%).
  `components/admin/photo-input.tsx`. _Catatan: `sharp` server-side dibatalkan karena
  konflik dengan next/og (OG image) — pendekatan client-side bebas dependency._
- **#6 IndexNow** — ping instan Bing/Yandex/Seznam/Naver saat produk/artikel dibuat/diubah
  (`src/lib/indexnow.ts` + `/api/indexnow-key`, env `INDEXNOW_KEY`). _Ping Google sudah
  dihentikan 2023 → daftarkan sitemap di Google Search Console._
- **#5 Broken affiliate checker** — cron mingguan `/api/cron/link-check` (CRON_SECRET) cek
  link afiliasi, hasil ke model `LinkCheck` (terpisah dari PriceOffer agar freshness aman),
  link bermasalah tampil di `/admin/harga`. **Konservatif**: hanya flag 404/410/5xx/jaringan;
  403/429 (blokir bot) diabaikan agar tak false-positive.

### 🗑️ Soft-delete, audit detail & PWA
- **Soft delete (Trash)** — hapus produk kini memindah ke **`/admin/trash`** (recoverable);
  `Product.deletedAt` + **semua query publik/admin memfilter** `deletedAt: null` (terverifikasi
  produk terhapus hilang dari listing). Pulihkan (staff) / hapus permanen (admin only).
- **Activity log lebih detail** — `AuditLog` + `ip`/`userAgent`/`country` (negara via header
  Vercel), tampil di `/admin/log`.
- **PWA installable** — manifest diperkuat (ikon 512 + maskable, scope/id), **service worker**
  (`/sw.js`, network-first + fallback offline) + registrasi, tombol **"Pasang Aplikasi"** di
  footer (muncul saat browser menawarkan install). User bisa "download" shortcut ke home screen.

### 🧰 Admin ops & data-safety (pra-deploy)
- **Backup & Export** (`/admin/backup`) — **Download Backup JSON** (semua tabel) +
  **Export CSV** per tabel (produk, kategori, artikel, harga, ulasan, permintaan,
  subscriber, klik, alert, pesanan) via `/api/admin/export` (auth-gated → 401 tanpa login).
- **Health Check** di dashboard — "Status Sistem": Database, Auth Secret, Seed Key, AI,
  Email, Cron, Redis, GA4, Sentry, Turnstile (🟢 aktif / 🔴 wajib / ⚪ nonaktif).
- **Pencarian admin** — kotak cari produk (nama/merk) di dashboard.
- **Auto-slug anti-bentrok** — slug dari nama otomatis; bila bentrok → `-2`, `-3`, …

### 🧲 Lead generation & sinyal permintaan
- **Request Produk** (`/request-produk`) — pengunjung mengirim produk yang dicari
  (nama/merk/keterangan/kontak) → model `ProductRequest` → admin **`/admin/permintaan`**
  (status new/reviewed/done + hapus). Anti-spam: rate-limit + honeypot + captcha.
- **Lead-magnet PDF** (`/panduan-gratis`) — "Panduan Instalasi Listrik Rumah Aman":
  email → simpan ke `NewsletterSubscriber` (dengan `source`) → unduh
  `public/downloads/panduan-instalasi-rumah-aman.pdf` (PDF asli, ter-generate).
  `NewsletterSubscriber.source` baru membedakan asal (newsletter / lead-magnet).

### 🆕 Fitur publik baru
- **Project Builder** (`/rekomendasi`) — menggantikan "Smart Finder". Input
  daya/AC/pompa/lampu/stopkontak → **daftar belanja berjumlah** (bill of materials) +
  ukuran proteksi utama (MCB/kabel) + estimasi biaya + **CTA belanja satu toko** afiliasi
  (mengatasi risiko komisi multi-item). _Sekaligus memperbaiki bug: finder lama
  me-render kosong karena `product.id ≠ slug`._
- **SLO Assistant** (`/slo`) — panduan Sertifikat Laik Operasi: grounding, MCB, kabel,
  uji isolasi (megger), **NIDI** (syarat penting), + kalkulator kebutuhan & produk
  pendukung. Lembaga inspeksi: Misalnya PT.PILAR/PPILN; NIDI: Misalnya LANGIT/dll.
- **PLN Assistant** (`/pln`) — Tambah Daya / Pasang Baru / Migrasi Prabayar + produk.
- **Video Kelistrikan** (`/video`) — galeri video dari produk ber-`videoUrl`.
- **Ulasan Singkat (Review AI)** di halaman produk — pros/kontra/cocok-untuk; dibuat
  otomatis dari spesifikasi, atau lebih kaya via Claude (tombol admin "Generate Ulasan AI").

### 💰 Transparansi harga (semi-otomatis, bukan scraping)
- Harga ditandai **"indikatif" + tanggal**; harga final mengikuti marketplace.
- **Penanda harga usang** (> 7 hari) di kartu & halaman produk.
- **`/admin/harga`** — dashboard kesegaran + **update massal** + tombol konfirmasi.
- **Cron `/api/cron/price-check`** — email admin harga usang (harian) + **banner** di
  dashboard admin. Seam `price-source.ts` siap untuk API afiliasi resmi.

### 🔒 Pengaman go-live (env-gated)
- **Rate limiter async** + backend **Upstash Redis** (lintas instance) + fallback memori.
- **Cloudflare Turnstile** (atau reCAPTCHA) — verifikasi `verifyCaptcha` + widget
  `<Captcha>` di form newsletter & price-alert; CSP diperbarui.
- **Sentry** — `monitoring.ts` (envelope HTTP, tanpa SDK berat) + `instrumentation.ts`
  (`onRequestError`).

### 🛒 Fondasi penjualan langsung (DORMAN, default OFF)
- Model DB `Order`/`OrderItem`/`Payment` + field produk `saleMode/directPrice/stock/
  weightGram/sku`. Sakelar **Mode Toko** + panel **`/admin/pesanan`**. Abstraksi payment
  provider (`src/lib/payment/provider.ts`). Detail: `docs/COMMERCE.md`.

### 🐛 Perbaikan & kebersihan
- Perbaiki bug Smart Finder (id≠slug) → Project Builder me-resolve dari katalog hidup.
- Perbaiki 4 isu lint pra-ada (`setState-in-effect` → `useSyncExternalStore` di
  theme-toggle/store/cookie-consent; import tak terpakai di blog).
- Halaman legal (Tentang/Disclaimer/Privasi/Ketentuan) disesuaikan untuk Mode Toko.

### 🚫 Sengaja TIDAK dibangun (dengan alasan)
- **Scraping harga live** marketplace — melanggar ToS & rapuh (pakai alur semi-otomatis).
- **Forum komunitas** & **dashboard akun user publik** — butuh sistem auth publik
  (keputusan besar tersendiri).
- **WhatsApp broadcast** — butuh WhatsApp Business API (verifikasi Meta).
- **RAG vektor untuk AI** — tidak perlu; chat sudah catalog-grounded (relevan saat
  katalog > ~150 produk).
