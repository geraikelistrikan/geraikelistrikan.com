import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { ProsePage } from "@/components/legal/prose-page";

export const metadata: Metadata = buildMetadata({
  title: "Kebijakan Privasi",
  description:
    "Bagaimana Gerai Kelistrikan mengumpulkan, menggunakan, dan melindungi data Anda — sesuai UU Pelindungan Data Pribadi Indonesia.",
  path: "/privasi",
});

export default function PrivasiPage() {
  return (
    <ProsePage
      title="Kebijakan Privasi"
      updated="23 Juni 2026"
      intro={`Privasi Anda penting. Kebijakan ini menjelaskan data apa yang kami kumpulkan dan bagaimana kami menggunakannya saat Anda memakai ${siteConfig.name}.`}
    >
      <p>
        Kami berupaya mematuhi <strong>UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi</strong>{" "}
        (UU PDP) Republik Indonesia.
      </p>

      <h2>Data yang kami kumpulkan</h2>
      <ul>
        <li>
          <strong>Tersimpan di perangkat Anda</strong> (penyimpanan lokal browser): wishlist, daftar
          belanja, produk yang baru dilihat, dan preferensi tema (terang/gelap). Data ini{" "}
          <strong>tidak dikirim ke server kami</strong> dan bisa Anda hapus kapan saja dengan
          membersihkan data situs di browser.
        </li>
        <li>
          <strong>Log klik afiliasi</strong>: saat Anda menekan tombol beli, kami mencatat
          marketplace, produk, waktu, alamat IP, dan jenis perangkat/browser (user-agent) untuk
          mengukur performa dan mencegah penyalahgunaan.
        </li>
        <li>
          <strong>Data pesanan</strong> (hanya bila Anda membeli langsung di situs ini, saat fitur
          tersedia): nama, kontak, alamat pengiriman, serta status pembayaran. Data ini diperlukan
          untuk memproses dan mengirim pesanan Anda, serta disimpan sebagai catatan transaksi yang
          sah.
        </li>
        <li>
          <strong>Asisten AI</strong>: bila fitur diaktifkan, pesan yang Anda ketik dikirim ke
          penyedia model AI (Anthropic) untuk menghasilkan jawaban. Jangan memasukkan data pribadi
          sensitif pada chat.
        </li>
        <li>
          <strong>Log server standar</strong> yang lazim dicatat untuk keamanan dan keandalan
          layanan.
        </li>
      </ul>

      <h2>Cara kami menggunakan data</h2>
      <ul>
        <li>Menyediakan dan meningkatkan fitur situs</li>
        <li>Mengukur performa rekomendasi dan tautan afiliasi</li>
        <li>Memproses, mengirim, dan mengelola pesanan pembelian langsung (bila Anda menggunakannya)</li>
        <li>Menjaga keamanan dan mencegah penyalahgunaan</li>
      </ul>
      <p>
        Kami <strong>tidak menjual data pribadi Anda</strong> kepada pihak ketiga.
      </p>

      <h2>Cookie</h2>
      <p>
        Kami menggunakan cookie sesi <code>httpOnly</code> hanya untuk <strong>login panel
        admin</strong>. Secara default kami <strong>tidak memasang cookie iklan atau pelacak pihak
        ketiga</strong>. Bila layanan analitik ditambahkan di kemudian hari, halaman ini akan
        diperbarui.
      </p>

      <h2>Pihak ketiga</h2>
      <ul>
        <li>
          <strong>Marketplace</strong> (Shopee, TikTok Shop, Tokopedia, Bukalapak) — saat Anda
          mengeklik tautan keluar, kebijakan privasi mereka berlaku.
        </li>
        <li>
          <strong>Penyedia AI</strong> (Anthropic) — memproses pesan Asisten AI bila diaktifkan.
        </li>
        <li>
          <strong>Penyedia pembayaran</strong> (mis. Midtrans/Xendit) — memproses pembayaran bila
          Anda melakukan pembelian langsung. Detail kartu/rekening Anda ditangani langsung oleh
          penyedia tersebut, bukan disimpan oleh kami.
        </li>
        <li>
          <strong>Jasa pengiriman</strong> — menerima nama dan alamat tujuan untuk mengantar pesanan
          pembelian langsung.
        </li>
        <li>
          <strong>Hosting & CDN</strong> (mis. Vercel, Cloudflare) — menjalankan dan mengamankan
          situs.
        </li>
      </ul>

      <h2>Keamanan</h2>
      <p>
        Kami menerapkan HTTPS, header keamanan (CSP, dll.), proteksi terhadap pengalihan
        berbahaya, dan pembatasan laju permintaan. Tidak ada sistem yang 100% aman, namun kami
        berupaya menjaga data sebaik mungkin.
      </p>

      <h2>Hak Anda</h2>
      <ul>
        <li>
          Menghapus data lokal kapan saja (mengosongkan{" "}
          <Link href="/wishlist">daftar belanja & wishlist</Link> atau membersihkan data browser).
        </li>
        <li>Meminta informasi, akses, atau penghapusan data dengan menghubungi kami.</li>
      </ul>

      <h2>Anak-anak</h2>
      <p>
        Situs ini tidak ditujukan untuk anak di bawah 13 tahun dan kami tidak dengan sengaja
        mengumpulkan data dari mereka.
      </p>

      <h2>Perubahan kebijakan</h2>
      <p>
        Kebijakan ini dapat diperbarui sewaktu-waktu. Tanggal “terakhir diperbarui” di atas
        menunjukkan versi terkini.
      </p>

      <h2>Hubungi kami</h2>
      <p>
        Untuk pertanyaan terkait privasi, email{" "}
        <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>. Lihat juga{" "}
        <Link href="/disclaimer">Disclaimer Afiliasi</Link>.
      </p>
    </ProsePage>
  );
}
