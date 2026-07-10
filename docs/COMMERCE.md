# Penjualan Langsung (Direct Sales) — Arsitektur & Cara Mengaktifkan

Situs ini adalah **marketplace afiliasi**: tombol beli mengarahkan pengunjung ke
Shopee/TikTok Shop/Tokopedia/Bukalapak. Fondasi untuk **menjual barang langsung**
(checkout internal) sudah dipasang sejak awal **tetapi dalam keadaan dorman** —
tidak memengaruhi pengunjung sampai diaktifkan.

Dokumen ini menjelaskan apa yang sudah ada, apa yang sengaja ditunda, dan langkah
mengaktifkan saat stok + gateway + izin usaha sudah siap.

## Status saat ini

| Komponen | Status | Lokasi |
| --- | --- | --- |
| Skema database pesanan | ✅ Terpasang | `prisma/schema.prisma` — `Order`, `OrderItem`, `Payment` |
| Field jual-langsung di produk | ✅ Terpasang | `Product.saleMode` / `directPrice` / `stock` / `weightGram` / `sku` |
| Sakelar "Mode Toko" | ✅ Terpasang (default **OFF**) | Setting `commerce_enabled`, halaman `/admin/pesanan` |
| Panel pesanan admin | ✅ Scaffold (status, kurir, resi) | `/admin/pesanan` |
| Abstraksi payment provider | ✅ Terpasang (default: transfer manual) | `src/lib/payment/provider.ts` |
| UI keranjang & checkout | ⏳ **Ditunda** | — |
| Integrasi gateway sungguhan | ⏳ **Ditunda** | — |
| Ongkir real-time (Biteship/RajaOngkir) | ⏳ **Ditunda** | — |

> **Mengapa UI checkout & gateway ditunda?** Keduanya butuh kunci API + entitas
> usaha untuk diuji, dan akan cepat usang bila dibangun tanpa dipakai. Skema DB —
> bagian yang paling menyakitkan untuk diubah belakangan — sudah final, jadi
> penambahan alur checkout nanti murni di lapisan UI/logika, tanpa migrasi DB.

## Model data

```
Order (1) ──< OrderItem (n)
Order (1) ──  Payment (1)
Product.saleMode: "affiliate" | "direct" | "both"
```

- `saleMode` **affiliate** (default) → produk hanya tampil dengan tombol afiliasi.
- `direct` / `both` → bisa dibeli via checkout internal **saat `commerce_enabled = 1`**.
- `OrderItem.productId` sengaja tanpa relasi FK kuat → pesanan tetap utuh sebagai
  catatan historis walau produk dihapus.

Helper baca: `isCommerceEnabled()`, `getOrders()`, `getOrderById()` di
`src/lib/repo.ts`.

## Mengaktifkan nanti (checklist)

1. **Legal/operasional**: badan usaha (PT/NIB), NPWP, kebijakan retur, perbarui
   `/ketentuan`. Pertimbangkan PPN.
2. **Tandai produk** yang dijual langsung di admin (Mode Penjualan + harga + stok +
   berat) — data ini boleh diisi dari sekarang.
3. **Pasang gateway**: implementasikan `PaymentProvider` (mis. `src/lib/payment/midtrans.ts`),
   daftarkan di `getPaymentProvider()`, set env `PAYMENT_PROVIDER=midtrans` + kunci API.
4. **Bangun UI** keranjang → checkout (alamat, ongkir, ringkasan) → panggil
   `getPaymentProvider().createCharge()` → simpan `Order` + `Payment`.
5. **Webhook** pembayaran → `verifyWebhook()` → ubah status `Order` jadi `paid`.
6. **Aktifkan** "Mode Toko" di `/admin/pesanan`.

## Variabel lingkungan (untuk fase aktif)

```bash
PAYMENT_PROVIDER=manual          # manual | midtrans | xendit
MANUAL_BANK_INFO="BCA 123456789 a.n. ..."   # instruksi transfer manual
# MIDTRANS_SERVER_KEY=...
# MIDTRANS_CLIENT_KEY=...
```

Selama `PAYMENT_PROVIDER` belum di-set ke gateway sungguhan, checkout memakai
**transfer manual** (pesanan `pending`, admin menandai lunas setelah verifikasi) —
aman dipakai sebelum punya gateway berizin.
