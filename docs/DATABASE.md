# Database — Gerai Kelistrikan

Saat ini aplikasi berjalan di atas **data mock** (`src/data/*`) sehingga bisa langsung
dijalankan tanpa server DB. Schema Prisma (`prisma/schema.prisma`) adalah desain produksi
untuk saat Anda mengaktifkan database.

## Model utama
- **Auth (NextAuth)**: `User`, `Account`, `Session`, `VerificationToken` (+ peran `role`).
- **Katalog**: `Category`, `Brand`, `Product`, `ProductSpec`, `ProductTag`, `PriceOffer`.
- **Koleksi pengguna**: `WishlistItem`, `ShoppingListItem`, `SavedComparison`, `RecentlyViewed`.
- **Konten**: `Article`, `ArticleTag`, `Faq`.
- **Analitik & afiliasi**: `AffiliateClick`, `PageView`, `NewsletterSubscriber`.

## Dev (SQLite)
```bash
# .env sudah berisi DATABASE_URL="file:./dev.db"
npx prisma migrate dev --name init   # buat DB + migrasi
npx prisma studio                    # GUI inspeksi data
```

## Produksi (PostgreSQL)
1. Ubah `datasource db { provider = "postgresql" }` di `schema.prisma`.
2. Set `DATABASE_URL` ke instance Postgres (mis. Neon/Supabase/Vercel Postgres).
3. `npx prisma migrate deploy`.

> Catatan portabilitas: schema sengaja menghindari enum & array native (memakai `String`)
> agar mulus dari SQLite ke PostgreSQL.

## Backup otomatis (WAJIB sebelum go-live)
Aktifkan **daily backup / point-in-time recovery** di penyedia DB:
- **Neon** — branching + PITR (riwayat ~7 hari di paket gratis; lebih lama di berbayar).
- **Supabase** — Daily backups (paket Pro) / PITR.
- **Vercel Postgres** — ikuti kebijakan backup penyedianya.

Tujuannya: bila admin tak sengaja menghapus produk/kategori massal, data bisa dipulihkan.
Pertimbangkan juga **ekspor berkala** (`pg_dump`) ke storage terpisah sebagai cadangan kedua.

## Migrasi dari mock → DB
1. `npx prisma generate` lalu buat singleton client di `src/lib/db.ts`.
2. Buat skrip seed (`prisma/seed.ts`) yang mengisi DB dari `src/data/*`.
3. Ganti pemanggil di `data/*` (mis. `getProduct`, `getProductsByCategory`) dengan query
   Prisma di Server Components — signature fungsi sudah dirancang agar mudah ditukar.
