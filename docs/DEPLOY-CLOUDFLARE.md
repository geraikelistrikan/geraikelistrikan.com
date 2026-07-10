# Deploy ke Cloudflare (Workers + D1 + R2)

Panduan lengkap men-deploy app ke Cloudflare Workers (via OpenNext), dengan
database **D1**, penyimpanan foto **R2**, cron, domain **geraikelistrikan.com**,
dan **HTTPS**.

> Ringkas: (1) auth wrangler → (2) buat D1 & R2 → (3) migrasi + secret → (4) deploy
> app → (5) deploy cron → (6) sambung domain + HTTPS → (7) seed + verifikasi.

---

## 0. Prasyarat (satu kali)

**a. Autentikasi wrangler** — salah satu:
- `npx wrangler login` (buka browser, login akun geraikelistrikan@gmail.com), **atau**
- Buat **API Token** (Cloudflare dashboard → My Profile → API Tokens → "Edit Cloudflare
  Workers" template) lalu set: `setx CLOUDFLARE_API_TOKEN "<token>"` (buka terminal baru).

**b. Masalah build di Windows** — `opennextjs-cloudflare build` membuat symlink; Windows
memblokirnya tanpa izin. Pilih satu:
- **Aktifkan Developer Mode**: Settings → Privacy & security → For developers → **Developer
  Mode = ON**. Lalu `npm run cf:deploy` jalan dari mesin ini. _(paling sederhana)_
- **Atau** deploy via **Cloudflare Pages (Git)** — build di Linux, tanpa isu symlink (lihat §8).

---

## 1. Buat D1 database

```bash
npx wrangler d1 create geraikelistrikan-db
```
Salin `database_id` dari output → tempel ke **`wrangler.toml`** (ganti
`REPLACE_WITH_D1_DATABASE_ID`).

## 2. Buat R2 bucket (foto produk)

```bash
npx wrangler r2 bucket create geraikelistrikan-uploads
```

## 3. Terapkan migrasi ke D1 (buat tabel)

```bash
npx wrangler d1 execute geraikelistrikan-db --file=migrations/0001_init.sql --remote
```
(Uji lokal opsional: ganti `--remote` dengan `--local`.)

## 4. Set secrets

Nilai kuat sudah dibuat (lihat catatan chat). Jalankan tiap perintah, tempel nilainya:
```bash
npx wrangler secret put AUTH_SECRET
npx wrangler secret put SEED_KEY
npx wrangler secret put DATABASE_URL       # isi: file:./cf.db  (placeholder, tak dipakai)
# opsional (aktifkan fitur terkait):
npx wrangler secret put ANTHROPIC_API_KEY  # Asisten AI + Review AI
npx wrangler secret put RESEND_API_KEY     # email alert/newsletter
npx wrangler secret put CRON_SECRET        # untuk cron (samakan di cron-worker)
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put INDEXNOW_KEY
npx wrangler secret put ADMIN_USERNAME     # (opsional) default ikhsanabukenzie
npx wrangler secret put ADMIN_PASSWORD     # (opsional) default @Ikhsan09
```
> `USE_D1`, `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL` sudah di `wrangler.toml [vars]`.
> `NEXT_PUBLIC_*` (GA, Turnstile site key) yang perlu ada saat build → set di `[vars]`
> `wrangler.toml` juga (bukan secret), karena di-inline ke bundel klien.

## 5. Deploy app

```bash
npm run cf:deploy
```
Ini menjalankan `opennextjs-cloudflare build` + `wrangler deploy`. (Butuh §0b beres.)

## 6. Deploy cron worker (terpisah)

```bash
cd cron-worker
npx wrangler deploy
npx wrangler secret put CRON_SECRET   # nilai SAMA dengan app
cd ..
```
Cron: price-alerts (tiap 6 jam), price-check (harian), link-check (mingguan).

## 7. Sambung domain + HTTPS

Di dashboard: **Workers & Pages → `geraikelistrikan` → Settings → Domains & Routes →
Add Custom Domain**:
- Tambah `www.geraikelistrikan.com` **dan** `geraikelistrikan.com`.

Cloudflare otomatis membuat record DNS + **sertifikat SSL (HTTPS)**. Lalu:
- **SSL/TLS → Overview**: mode **Full**.
- **SSL/TLS → Edge Certificates → Always Use HTTPS = ON** (paksa http→https).
- (opsi) **HSTS = Enable** (kode sudah kirim header HSTS).

## 8. (Alternatif §0b/§5) Deploy via Cloudflare Pages (Git, build Linux)

1. Push repo ke GitHub.
2. Cloudflare → Workers & Pages → Create → Pages → Connect Git → pilih repo.
3. Build command: `npx opennextjs-cloudflare build` · Output dir: `.open-next`.
4. Set **bindings** (D1 `DB`, R2 `R2`) + **env vars/secrets** di Settings Pages
   (sama seperti §4). Deploy. Domain: Pages → Custom domains.

## 9. Seed + verifikasi

Setelah app live + migrasi diterapkan, isi data awal (admin + katalog contoh):
```bash
curl -X POST "https://www.geraikelistrikan.com/api/admin/seed?key=<SEED_KEY>"
```
Lalu cek:
- `https://www.geraikelistrikan.com` tampil (HTTPS/gembok).
- Login `/masuk` (user `ikhsanabukenzie` / `@Ikhsan09` atau nilai ADMIN_* Anda).
- Upload foto produk di admin → tersimpan ke R2, tampil via `/api/uploads/...`.

---

## Catatan
- **DB lokal vs produksi**: lokal pakai SQLite `dev.db` (env `USE_D1` kosong); produksi
  pakai D1 (`USE_D1=1` di wrangler.toml). Kode sama, `src/lib/db.ts` memilih otomatis.
- **Auth**: password kini PBKDF2 (Web Crypto) → hash lama tak berlaku; seed membuat ulang admin.
- **Iterasi**: Next 16 di Cloudflare masih baru — jika ada error runtime setelah deploy,
  kirim log (`npx wrangler tail`) dan kita perbaiki.
