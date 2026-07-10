import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { ProsePage } from "@/components/legal/prose-page";

export const metadata: Metadata = buildMetadata({
  title: "Syarat & Ketentuan",
  description: `Syarat dan ketentuan penggunaan ${siteConfig.name} — platform referensi & afiliasi produk kelistrikan.`,
  path: "/ketentuan",
});

export default function KetentuanPage() {
  return (
    <ProsePage
      title="Syarat & Ketentuan"
      updated="23 Juni 2026"
      intro={`Dengan menggunakan ${siteConfig.name}, Anda menyetujui syarat dan ketentuan berikut.`}
    >
      <h2>1. Sifat layanan</h2>
      <p>
        {siteConfig.name} adalah platform <strong>referensi dan afiliasi</strong> produk kelistrikan.
        Untuk sebagian besar produk, kami menampilkan informasi dan mengarahkan Anda ke marketplace
        mitra (Shopee, TikTok Shop, Tokopedia, Bukalapak) untuk menyelesaikan pembelian; pada produk
        tersebut kami <strong>tidak menyimpan stok, memproses pembayaran, maupun mengirim barang</strong>.
        Untuk <strong>produk tertentu</strong> yang ditandai dapat dibeli langsung, berlaku{" "}
        <a href="#pembelian-langsung">ketentuan pembelian langsung</a> pada poin 4.
      </p>

      <h2>2. Penggunaan yang diizinkan</h2>
      <p>
        Anda setuju memakai situs ini secara wajar dan legal, tidak menyalahgunakan fitur (mis. spam
        ulasan, percobaan akses tidak sah, scraping massal, atau mengganggu layanan).
      </p>

      <h2>3. Harga, ketersediaan & kalkulator</h2>
      <p>
        Harga, diskon, dan ketersediaan bersifat <strong>indikatif</strong> dan dapat berbeda saat
        Anda membeli — selalu cek di marketplace. Hasil <Link href="/kalkulator">kalkulator</Link> dan
        rekomendasi adalah <strong>estimasi</strong>, bukan saran teknis profesional. Untuk instalasi
        nyata, konsultasikan dengan teknisi bersertifikat.
      </p>

      <h2 id="pembelian-langsung">4. Pembelian langsung (bila tersedia)</h2>
      <p>
        Untuk produk tertentu yang ditandai dapat dibeli langsung di situs ini, berlaku ketentuan
        berikut:
      </p>
      <ul>
        <li>
          Pesanan yang Anda buat merupakan <strong>penawaran untuk membeli</strong>; kontrak jual-beli
          terbentuk setelah kami mengonfirmasi pesanan dan pembayaran diterima.
        </li>
        <li>
          <strong>Pembayaran</strong> diproses melalui penyedia pembayaran pihak ketiga yang sah.
          Harga tertera dalam Rupiah dan sudah termasuk pajak yang berlaku kecuali dinyatakan lain.
        </li>
        <li>
          <strong>Ketersediaan stok</strong> dapat berubah; bila barang habis setelah pembayaran,
          kami menghubungi Anda untuk penggantian atau pengembalian dana penuh.
        </li>
        <li>
          <strong>Pengiriman</strong> dilakukan melalui jasa ekspedisi; estimasi waktu dan ongkos
          ditampilkan saat checkout dan dapat bervariasi sesuai tujuan.
        </li>
        <li>
          <strong>Pengembalian &amp; pembatalan</strong> mengikuti hak konsumen sesuai{" "}
          <strong>UU No. 8 Tahun 1999 tentang Perlindungan Konsumen</strong> dan kebijakan yang kami
          tampilkan saat pembelian.
        </li>
      </ul>
      <p>
        Selama opsi pembelian langsung belum tersedia pada sebuah produk, seluruh pembelian tetap
        dilakukan melalui marketplace mitra.
      </p>

      <h2>5. Konten & ulasan</h2>
      <p>
        Ulasan yang Anda kirim dapat kami moderasi atau hapus. Anda bertanggung jawab atas konten yang
        Anda kirimkan dan memberi kami izin menampilkannya. Konten, merek, dan tampilan situs
        dilindungi hak kekayaan intelektual.
      </p>

      <h2>6. Tautan & layanan pihak ketiga</h2>
      <p>
        Tautan keluar menuju marketplace dan layanan pihak ketiga tunduk pada syarat dan kebijakan
        mereka masing-masing. Kami tidak bertanggung jawab atas transaksi, garansi, atau layanan di
        platform tersebut.
      </p>

      <h2>7. Batasan tanggung jawab</h2>
      <p>
        Situs disediakan “sebagaimana adanya”. Sejauh diizinkan hukum, kami tidak bertanggung jawab
        atas kerugian yang timbul dari penggunaan informasi, kalkulator, atau tautan di situs ini.
      </p>

      <h2>8. Perubahan</h2>
      <p>
        Kami dapat mengubah fitur, konten, atau ketentuan ini sewaktu-waktu. Versi terbaru ditandai
        dengan tanggal pembaruan di atas.
      </p>

      <h2>9. Hukum yang berlaku</h2>
      <p>Ketentuan ini diatur oleh hukum Republik Indonesia.</p>

      <h2>10. Kontak</h2>
      <p>
        Pertanyaan? Email <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
        Lihat juga <Link href="/privasi">Kebijakan Privasi</Link> dan{" "}
        <Link href="/disclaimer">Disclaimer Afiliasi</Link>.
      </p>
    </ProsePage>
  );
}
