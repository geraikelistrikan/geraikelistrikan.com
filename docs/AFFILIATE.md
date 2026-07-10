# Strategi Afiliasi & Pelacakan

## Prinsip
Website tidak memproses transaksi. Setiap tombol "Beli" mengarahkan pengguna ke
marketplace mitra melalui tautan afiliasi, di mana komisi diperoleh.

## Alur tautan terlacak (first-party)

```
Tombol Beli → /api/go?m=<marketplace>&pid=<productId>&u=<destinasi>
            → catat klik (console → DB di prod)
            → validasi host (allowlist)
            → 302 redirect ke destinasi (dengan tag afiliasi)
```

Keuntungan pola ini:
- **Terukur**: setiap klik tercatat (marketplace, produk, waktu, IP/UA) → analitik konversi.
- **Terpusat**: tujuan/tag bisa diganti tanpa menyentuh ribuan tautan.
- **Aman**: allowlist host mencegah open-redirect (lihat [SECURITY](SECURITY.md)).

## Tag afiliasi
`lib/affiliate.ts → affiliateTags` membaca env per marketplace:
`NEXT_PUBLIC_AFF_SHOPEE`, `_TIKTOK`, `_TOKOPEDIA`, `_BUKALAPAK`.
`withAffiliateTag()` menambahkan parameter tag ke URL tujuan.

> Ganti `affiliateUrl` di `data/products.ts` (saat ini URL pencarian) dengan
> **deep link produk asli** dari masing-masing program afiliasi untuk konversi optimal.

## Maksimalkan konversi (Smart Shopping List)
Halaman `/wishlist` mengelompokkan item daftar belanja ke **marketplace termurah
per item**, menampilkan subtotal per marketplace + total — mendorong checkout
melalui beberapa tautan afiliasi sekaligus.

## Atribusi & kepatuhan
- Semua tautan keluar pakai `rel="nofollow sponsored noopener"` (kepatuhan SEO & afiliasi).
- Disclosure afiliasi tampil di footer dan halaman detail produk (kewajiban transparansi).

## Pelacakan produksi
Aktifkan tabel `AffiliateClick` (Prisma) dan tulis klik dari `/api/go`. Bangun dasbor
admin (klik per marketplace/produk, tren, konversi) dari data ini.
