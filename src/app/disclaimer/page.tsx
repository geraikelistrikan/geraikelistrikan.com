import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { ProsePage } from "@/components/legal/prose-page";

export const metadata: Metadata = buildMetadata({
  title: "Disclaimer Afiliasi",
  description:
    "Pengungkapan afiliasi Gerai Kelistrikan: bagaimana tautan afiliasi bekerja, komisi, serta keterbatasan harga, rekomendasi, dan hasil kalkulator.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <ProsePage
      title="Disclaimer Afiliasi"
      updated="23 Juni 2026"
      intro="Transparansi penting bagi kami. Halaman ini menjelaskan hubungan afiliasi kami dan batasan informasi yang ditampilkan."
    >
      <h2>Tautan afiliasi & komisi</h2>
      <p>
        {siteConfig.name} berpartisipasi dalam program afiliasi <strong>Shopee</strong>,{" "}
        <strong>TikTok Shop</strong>, <strong>Tokopedia</strong>, dan <strong>Bukalapak</strong>.
        Tombol seperti “Beli” atau “Buka toko” adalah <strong>tautan afiliasi</strong>. Jika Anda
        membeli melalui tautan tersebut, kami dapat memperoleh komisi —{" "}
        <strong>tanpa biaya tambahan untuk Anda</strong>. Tautan keluar ditandai{" "}
        <code>rel=&quot;sponsored nofollow&quot;</code> sesuai pedoman.
      </p>

      <h2>Untuk produk afiliasi, kami bukan penjual</h2>
      <p>
        Untuk produk yang ditautkan ke marketplace, kami <strong>tidak memproses pembayaran, tidak
        menyimpan stok, dan tidak melakukan pengiriman</strong>. Seluruh transaksi, pembayaran,
        garansi, pengembalian, dan layanan pelanggan sepenuhnya menjadi tanggung jawab marketplace
        dan penjual yang bersangkutan.
      </p>

      <h2>Produk yang dijual langsung</h2>
      <p>
        Untuk <strong>sebagian produk tertentu</strong>, Gerai Kelistrikan dapat bertindak sebagai
        penjual langsung — ditandai dengan opsi pembelian langsung di halaman produk. Transaksi
        seperti ini diatur oleh <Link href="/ketentuan">Syarat &amp; Ketentuan</Link> kami,
        mencakup pembayaran, pengiriman, dan pengembalian sesuai peraturan perlindungan konsumen.
        Selama opsi tersebut belum aktif, seluruh pembelian tetap melalui marketplace mitra.
      </p>

      <h2>Harga & ketersediaan</h2>
      <p>
        Harga, diskon, rating, dan jumlah terjual yang ditampilkan bersifat <strong>indikatif</strong>{" "}
        dan dapat berbeda dari kondisi di marketplace saat Anda membeli. Selalu{" "}
        <strong>periksa harga dan detail final di halaman marketplace</strong> sebelum melakukan
        pembayaran.
      </p>

      <h2>Rekomendasi, kalkulator & keselamatan</h2>
      <p>
        Rekomendasi produk (termasuk dari Asisten AI dan Smart Finder) bersifat informatif
        berdasarkan data katalog kami dan <strong>bukan saran teknis profesional</strong>. Hasil{" "}
        <Link href="/kalkulator">kalkulator</Link> adalah <strong>estimasi</strong> untuk membantu
        perencanaan. Untuk instalasi nyata, <strong>konsultasikan dengan teknisi listrik
        bersertifikat</strong> dan ikuti standar SNI/PUIL. Kami tidak bertanggung jawab atas
        kerugian akibat penggunaan informasi di situs ini.
      </p>

      <h2>Independensi editorial</h2>
      <p>
        Adanya potensi komisi tidak mengubah cara kami menampilkan perbandingan harga: kami
        mengurutkan penawaran berdasarkan <strong>harga termurah</strong> secara apa adanya.
      </p>

      <h2>Pertanyaan</h2>
      <p>
        Hubungi kami di <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
        Lihat juga <Link href="/privasi">Kebijakan Privasi</Link> dan{" "}
        <Link href="/tentang">Tentang Kami</Link>.
      </p>
    </ProsePage>
  );
}
