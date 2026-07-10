import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { ProsePage } from "@/components/legal/prose-page";

export const metadata: Metadata = buildMetadata({
  title: "Tentang Kami",
  description:
    "Mengenal Gerai Kelistrikan — portal referensi & belanja produk kelistrikan Indonesia yang menggabungkan banding harga, kalkulator, asisten AI, dan edukasi.",
  path: "/tentang",
});

export default function TentangPage() {
  return (
    <ProsePage
      title="Tentang Kami"
      intro={`${siteConfig.name} adalah portal referensi dan belanja produk kelistrikan di Indonesia — menggabungkan perbandingan harga, edukasi, dan alat bantu teknis dalam satu tempat.`}
    >
      <h2>Apa itu Gerai Kelistrikan?</h2>
      <p>
        Saat ini Gerai Kelistrikan <strong>berfokus sebagai platform afiliasi</strong> — kami
        membantu Anda <strong>menemukan produk kelistrikan yang tepat</strong> dan{" "}
        <strong>membandingkan harganya</strong> di marketplace tepercaya: Shopee, TikTok Shop,
        Tokopedia, dan Bukalapak. Untuk sebagian besar produk, tombol beli mengarahkan Anda ke
        marketplace mitra untuk menyelesaikan transaksi.
      </p>
      <p>
        Untuk <strong>produk tertentu</strong>, ke depan kami juga dapat menyediakan{" "}
        <strong>pembelian langsung</strong> di situs ini. Bila opsi tersebut tersedia pada sebuah
        produk, ketentuan pembayaran, pengiriman, dan pengembalian mengikuti{" "}
        <Link href="/ketentuan">Syarat &amp; Ketentuan</Link>.
      </p>

      <h2>Yang kami tawarkan</h2>
      <ul>
        <li>
          <strong>Banding harga lintas marketplace</strong> untuk setiap produk, agar Anda mendapat
          penawaran terbaik. <Link href="/produk">Lihat katalog →</Link>
        </li>
        <li>
          <strong>6 kalkulator listrik</strong> (kW↔VA, ukuran kabel, MCB, panel surya, beban
          listrik). <Link href="/kalkulator">Coba kalkulator →</Link>
        </li>
        <li>
          <strong>Smart Product Finder</strong> & <strong>Asisten AI</strong> untuk rekomendasi
          produk sesuai kebutuhan. <Link href="/rekomendasi">Cari produk →</Link>
        </li>
        <li>
          <strong>Blog & panduan</strong> dari sisi teknis kelistrikan. <Link href="/blog">Baca blog →</Link>
        </li>
        <li>
          <strong>Live Shopping</strong> dan perbandingan produk berdampingan.
        </li>
      </ul>

      <h2>Untuk siapa?</h2>
      <ul>
        <li>Pemilik rumah yang ingin instalasi aman & hemat</li>
        <li>Teknisi listrik dan kontraktor</li>
        <li>Teknisi industri</li>
        <li>Installer panel surya</li>
        <li>Pelanggan layanan PLN dan SLO</li>
      </ul>

      <h2>Cara kami bekerja</h2>
      <p>
        Fokus utama kami adalah <strong>kurasi, perbandingan, dan edukasi</strong>. Pendapatan utama
        kami berasal dari <strong>komisi afiliasi</strong> ketika Anda membeli melalui tautan kami,
        tanpa biaya tambahan untuk Anda. Untuk produk yang kami jual langsung (bila tersedia), harga
        sudah tertera jelas di halaman produk. Selengkapnya di{" "}
        <Link href="/disclaimer">Disclaimer Afiliasi</Link>.
      </p>

      <h2>Komitmen kami</h2>
      <ul>
        <li>
          <strong>Transparansi</strong> — harga dan tautan afiliasi diungkap dengan jelas.
        </li>
        <li>
          <strong>Keselamatan</strong> — mendorong produk ber-SNI dan instalasi sesuai PUIL.
        </li>
        <li>
          <strong>Akurasi</strong> — kalkulator dan informasi disusun cermat (tetap merupakan
          estimasi; konsultasikan dengan teknisi bersertifikat untuk pekerjaan nyata).
        </li>
      </ul>

      <h2>Hubungi kami</h2>
      <p>
        Pertanyaan, masukan, atau kerja sama? Email kami di{" "}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
      </p>
    </ProsePage>
  );
}
