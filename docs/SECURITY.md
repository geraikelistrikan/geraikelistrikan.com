# Keamanan — Gerai Kelistrikan

## Sudah diimplementasikan

### HTTP Security Headers (`next.config.ts`)
- **Content-Security-Policy** — membatasi sumber script/style/img/frame. Mengizinkan
  embed YouTube/TikTok Live dan gambar https (CDN marketplace).
- **Strict-Transport-Security** (HSTS, preload) — paksa HTTPS.
- **X-Frame-Options: SAMEORIGIN** — cegah clickjacking.
- **X-Content-Type-Options: nosniff**.
- **Referrer-Policy: strict-origin-when-cross-origin**.
- **Permissions-Policy** — matikan kamera/mikrofon/geolokasi.
- `poweredByHeader: false` — sembunyikan `X-Powered-By`.

### Proteksi Open-Redirect (`/api/go`)
Endpoint pelacak klik afiliasi memvalidasi URL tujuan terhadap **allowlist host**
(`lib/affiliate.ts → ALLOWED_REDIRECT_HOSTS`). URL di luar daftar diabaikan dan
dialihkan ke `/produk`. Ini mencegah endpoint disalahgunakan sebagai open redirect.

### Autentikasi Admin (user-based)
- Login berbasis **username + password** terhadap tabel `User` (bukan shared password).
- Password di-hash dengan **scrypt** (`node:crypto`) + salt acak + perbandingan timing-safe
  (`lib/password.ts`).
- Sesi = **token ber-tanda-tangan HMAC-SHA256** (`lib/auth.ts`) berisi `uid`+`exp`;
  tidak bisa dipalsukan tanpa `AUTH_SECRET`. Cookie `httpOnly`, `sameSite=lax`,
  `secure` (produksi), masa berlaku 8 jam.
- Rute `/admin/*` dijaga `src/proxy.ts` (verifikasi tanda tangan, runtime edge).
- Setiap mutasi (server action) memanggil `requireAdmin()` yang memverifikasi sesi **dan**
  bahwa user masih ada dengan `role = "admin"`.
- Pesan error login generik (tidak membocorkan username vs password).

### Rate limiting
- `/api/admin/login`: 5 percobaan / 5 menit per IP (anti brute-force).
- `/api/chat`: 20 permintaan / menit per IP; juga newsletter, price-alert, review.
- `lib/rate-limit.ts` kini **async**. Default in-memory (1 instance). Untuk produksi
  multi-instance (Vercel scale), set `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
  → limit ditegakkan di **Upstash Redis** (REST, lewat `fetch`) sehingga tidak "bocor"
  antar-instance. Gagal Redis → fallback memori (request tak pernah hard-fail).

### Anti-spam (Cloudflare Turnstile / reCAPTCHA)
- Verifikasi server `lib/captcha.ts → verifyCaptcha(token, ip)` — **Turnstile** (utama,
  bila `TURNSTILE_SECRET_KEY`) atau **reCAPTCHA** (`RECAPTCHA_SECRET_KEY`); **mengizinkan**
  bila tak ada kunci (form tetap jalan).
- Widget klien `components/security/captcha.tsx` (`<Captcha>`) terpasang di form
  **newsletter** & **price-alert**; render hanya bila `NEXT_PUBLIC_TURNSTILE_SITE_KEY`/
  reCAPTCHA site key diset. CSP `next.config.ts` sudah mengizinkan host Turnstile/Google.

### Error monitoring (Sentry, opsional)
- `lib/monitoring.ts → captureException()` mengirim error ke Sentry via **envelope HTTP**
  (tanpa paket `@sentry/nextjs`) bila `SENTRY_DSN` diset; selain itu log konsol.
- `src/instrumentation.ts → onRequestError` meneruskan error server otomatis; error yang
  tertangkap (mis. `/api/chat`) dilaporkan eksplisit.

### Endpoint seed
- `POST /api/admin/seed` memerlukan `SEED_KEY`; **dinonaktifkan di produksi** bila
  `SEED_KEY` tidak diset. Re-seed dari admin memakai server action ber-auth.

### XSS & injeksi
- React meng-escape output. `dangerouslySetInnerHTML` hanya untuk JSON-LD/script tema
  buatan server (bukan input pengguna). Konten admin dirender sebagai teks (ter-escape).
- Prisma memakai query parameterized → aman dari SQL injection.

## Aktivasi produksi (tinggal isi kunci)

- **Set `AUTH_SECRET`** & **`SEED_KEY`** — **WAJIB**, minimal 64 karakter acak.
  Generate dengan: `openssl rand -base64 64`. **Jangan** pakai nilai lemah seperti
  `AUTH_SECRET=123456` atau `AUTH_SECRET=geraikelistrikan` (sesi bisa dipalsukan).
  Juga **ganti password admin default** sebelum produksi.
- **Upstash Redis** (`UPSTASH_REDIS_REST_URL/TOKEN`) — rate limit lintas instance.
- **Cloudflare Turnstile** (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`).
- **Sentry** (`SENTRY_DSN`) — monitoring error.

> Catatan: rate limit Redis, Turnstile, dan Sentry **sudah diimplementasikan** dan
> tinggal diaktifkan dengan kunci di atas (env-gated; tanpa kunci tetap aman).

## Rencana hardening lanjutan (belum)

1. **CSP berbasis nonce** — ganti `'unsafe-inline'`/`'unsafe-eval'` pada `script-src`
   dengan nonce per-request via `proxy.ts`.
2. **Cloudflare** — WAF, bot fight mode, caching di depan Vercel.
3. **Validasi input API** — tambah `zod` untuk body `/api/chat` & server actions.
4. **`@sentry/nextjs` penuh** — source maps, tracing, releases (seam `monitoring.ts` siap).
5. **NextAuth** penuh bila butuh akun publik/OAuth (model `User`/`Account`/`Session` siap).
