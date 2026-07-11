# HANDOFF — Gerai Kelistrikan

Read this before changing build, deploy, or database code. It captures the
non-obvious decisions that keep the Cloudflare deploy working. Breaking any of
the **⚠️ rules** below will break production.

> **For AI assistants (Trae, Cursor, Claude, etc.):** the Cloudflare deploy uses
> a hand-tuned pipeline that works around real OpenNext/Prisma/Windows bugs. Do
> **not** "simplify", "clean up", or "modernize" `package.json` scripts,
> `next.config.ts`, `prisma/schema.prisma`, or the `scripts/patch-*.mjs` files
> without reading the reasons here first. If a change touches deploy, verify with
> the check in §4 before and after.

---

## 1. What this is

- **Affiliate marketplace** for electrical products (Indonesian). Users compare
  prices; "Beli" buttons redirect to Shopee/TikTok Shop/Tokopedia/Bukalapak.
- **Stack:** Next.js 16 (App Router) · TypeScript · Tailwind v4 · Prisma 6 ·
  Zustand. **Deployed on Cloudflare Workers** via **OpenNext**, with **D1**
  (database) and **R2** (image uploads).
- **Live:** https://www.geraikelistrikan.com — also `geraikelistrikan.com`.
- **Repo:** https://github.com/geraikelistrikan/geraikelistrikan.com
- **Local path:** `D:\geraikelistrikan-web` (must stay on a path **without
  spaces** — Node/Next tooling breaks otherwise).

---

## 2. Run locally

```bash
npm install
npx prisma generate
npm run dev            # http://localhost:3000
```

- **Local uses SQLite** (`prisma/dev.db`); **production uses D1**. The switch is
  automatic in `src/lib/db.ts` via the `USE_D1` env var (set only on Cloudflare).
- Secrets live in **`.env.local`** (gitignored). For the AI assistant locally,
  put your key there: `ANTHROPIC_API_KEY=sk-ant-...`.
- First run needs data: **seed** via the admin "Re-seed" button, or
  `POST /api/admin/seed?key=<SEED_KEY>`.
- **Admin login:** `/masuk` (default user is in `src/lib/seed.ts`). `/admin/*` is
  gated by `src/app/admin/layout.tsx`.

---

## 3. Deploy — the custom pipeline (read before touching)

```bash
npm run cf:deploy      # = npm run cf:build && wrangler deploy
```

`cf:build` runs this exact chain (in `package.json`):

```
prisma generate
  → node scripts/patch-prisma-conditions.mjs
  → next build --webpack
  → node scripts/patch-prisma-conditions.mjs
  → opennextjs-cloudflare build --skipBuild
  → node scripts/patch-wasm-paths.mjs
```

Why each piece exists (do **not** remove any of it):

| Step | Reason it's there |
|---|---|
| **`next build --webpack`** (NOT Turbopack) | Turbopack's server chunks can't be loaded on Cloudflare's `workerd` runtime → `ChunkLoadError` at runtime. Webpack chunks work. |
| **`output: "standalone"`** in `next.config.ts` | Required so `opennextjs-cloudflare build --skipBuild` has the standalone server output to bundle. |
| **`previewFeatures = ["driverAdapters"]`** in `prisma/schema.prisma` | Generates Prisma's **WASM query engine**. Without it, only the native library engine exists — which crashes on `workerd` doing OpenSSL detection via `fs.readdir` (unenv "not implemented") → HTTP 500 on **every** route. |
| **`scripts/patch-prisma-conditions.mjs`** | Reorders Prisma's `#main-entry-point` subpath map so `workerd`/`edge-light` beat `node` → the bundler picks the WASM engine (`wasm.js`), not the native library engine. Also copies the WASM engine files into `.next/standalone`. Local `next dev` still gets the native engine (correct — Node can't `import()` `.wasm` without a flag). |
| **`outputFileTracingIncludes`** in `next.config.ts` | Force-traces the Prisma WASM files (`wasm.js`, `query_engine_bg.wasm`, loaders, `runtime/wasm-engine-edge.js`) into the build so OpenNext bundles them. |
| **`scripts/patch-wasm-paths.mjs`** | Safety net for a Windows backslash-corruption bug that mangles wasm `import()` paths; repoints them to the real files. No-op on a clean build. |

**Verify a build is correct** (the WASM engine won, not the native one):

```bash
grep -c "libssl.so" .open-next/server-functions/default/handler.mjs   # must be 0
```

Bundle must stay **under 3 MiB gzipped** on the free plan (that's why the dynamic
`@vercel/og` OG image was replaced with a static `public/og.png`). On Workers
**Paid** the limit is 10 MiB — the dynamic OG could be restored.

**Windows note:** OpenNext needs symlinks → enable **Developer Mode**
(Settings → For developers). Node's `fs.symlink` works even when PowerShell says
it's blocked.

**Instant rollback** if a deploy breaks production:

```bash
npx wrangler rollback <version-id>          # see: npx wrangler deployments list
```

⚠️ **After a rollback, `wrangler secret put` fails** ("latest version isn't
deployed"). Fix: run a clean `npm run cf:deploy` first (makes latest = active),
then set the secret.

---

## 4. ⚠️ Do NOT break these

- Don't swap `next build --webpack` back to the default (Turbopack).
- Don't delete `scripts/patch-prisma-conditions.mjs` or `scripts/patch-wasm-paths.mjs`, or remove them from the `cf:build` chain.
- Don't remove `output: "standalone"` or `outputFileTracingIncludes` from `next.config.ts`.
- Don't remove `previewFeatures = ["driverAdapters"]` from `prisma/schema.prisma`. (`queryCompiler` does **not** work with the `prisma-client-js` generator — it's silently ignored.)
- Don't add an in-app HTTP→HTTPS redirect. On Workers custom domains the worker sees `http` even for HTTPS clients → **redirect loop**. HTTPS is enforced at the Cloudflare edge ("Always Use HTTPS") + HSTS.
- Don't change `src/lib/db.ts`'s `USE_D1` gate (it's what keeps local dev on SQLite and production on D1).
- Don't commit `.env.local` or anything under `backups/` (both gitignored — they hold secrets / password hashes).

---

## 5. Architecture quick map

- **`src/lib/db.ts`** — lazy Proxy Prisma client. `USE_D1` set (Cloudflare) → D1 driver adapter + WASM engine; unset (local) → SQLite file + native engine.
- **Auth** — password = PBKDF2 via Web Crypto (`src/lib/password.ts`); session = HMAC-signed cookie (`src/lib/auth.ts`, needs `AUTH_SECRET`). `/admin/*` gated in `src/app/admin/layout.tsx`; login at `/masuk`.
- **Uploads** — `src/lib/upload.ts`: R2 on Cloudflare (served via `/api/uploads/[name]`), filesystem locally.
- **Cron** — separate worker in `cron-worker/` (price-alerts / price-check / link-check), deployed with `cd cron-worker && npx wrangler deploy`; shares `CRON_SECRET` with the app.
- **Cloudflare resources** — D1 `geraikelistrikan-db`, R2 `geraikelistrikan-uploads`; bindings + custom domains in `wrangler.toml`.

---

## 6. Environment variables

**Runtime secrets** — set with `npx wrangler secret put <NAME>` (never in git):
`AUTH_SECRET`, `SEED_KEY`, `CRON_SECRET`, `ANTHROPIC_API_KEY` (AI assistant), and
optional `RESEND_API_KEY` (email), `TURNSTILE_SECRET_KEY`, `INDEXNOW_KEY`,
`UPSTASH_REDIS_REST_URL`/`_TOKEN` (distributed rate-limit).

**Build-time public vars** — these are inlined into the client bundle, so they go
in `wrangler.toml [vars]` **and require a rebuild** (`npm run cf:deploy`), not
`wrangler secret put`: any `NEXT_PUBLIC_*` (e.g. `NEXT_PUBLIC_GA_ID`, affiliate
IDs, Turnstile site key).

Local equivalents go in `.env.local`.

---

## 7. Known issues / pending (as of 2026-07-10)

- **🔴 Free-plan CPU limit → intermittent `Error 1101/1102`.** Next SSR + Prisma
  WASM engine cold-start + PBKDF2 login exceed the free plan's **10 ms CPU/request**
  on cold isolates. There is **no code fix**. Real fix: **Cloudflare Workers Paid
  ($5/mo)** → CPU 10 ms → 30 s (and size 3 → 10 MiB). Just upgrade the plan; no
  redeploy needed.
- **AI assistant needs Anthropic credit.** The key is set, but the Anthropic
  account balance is $0 → chat gracefully falls back to catalog mode. Add credit
  at console.anthropic.com → Plans & Billing; then AI works automatically.
- **"Always Use HTTPS"** — enable in the Cloudflare dashboard (SSL/TLS → Edge
  Certificates). Do it there, not in-app (see §4).
- **Content** — the live DB is seeded with ~25 **sample** products. Replace with
  real products / affiliate links / photos via `/admin`.

---

## 8. Where to look

- **`docs/DEPLOY-CLOUDFLARE.md`** — full deploy runbook.
- `docs/SISTEM.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY.md` — system docs.
- `wrangler.toml`, `open-next.config.ts`, `next.config.ts`, `prisma/schema.prisma` — the config that makes the deploy work.
- `scripts/patch-prisma-conditions.mjs`, `scripts/patch-wasm-paths.mjs` — the build patches (commented with the why).
