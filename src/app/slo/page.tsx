import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { getProducts } from "@/lib/repo";
import { SloHelper } from "@/components/tools/slo-helper";

export const metadata: Metadata = buildMetadata({
  title: "SLO Assistant — Panduan Sertifikat Laik Operasi",
  description:
    "Pahami syarat SLO (Sertifikat Laik Operasi) listrik: grounding, MCB, ukuran kabel, dan uji tahanan isolasi (megger). Hitung kebutuhan & temukan produk pendukungnya.",
  path: "/slo",
});

// PLN standard connected-power (daya tersambung) tiers + ideal main breaker.
// 1φ: I = VA / 220 ; 3φ: I = VA / (√3 · 380).
const DAYA_1_FASA: [number, string][] = [
  [450, "2 A"],
  [900, "4 A"],
  [1300, "6 A"],
  [2200, "10 A"],
  [3500, "16 A"],
  [4400, "20 A"],
  [5500, "25 A"],
  [7700, "35 A"],
  [11000, "50 A"],
  [13200, "63 A"],
];
const DAYA_3_FASA: [number, string][] = [
  [3900, "3×6 A"],
  [6600, "3×10 A"],
  [10600, "3×16 A"],
  [13200, "3×20 A"],
  [16500, "3×25 A"],
  [23000, "3×35 A"],
  [33000, "3×50 A"],
  [41500, "3×63 A"],
  [53000, "3×80 A"],
  [66000, "3×100 A"],
  [82500, "3×125 A"],
  [105000, "3×160 A"],
  [131000, "3×200 A"],
  [147000, "3×225 A"],
  [197000, "3×300 A"],
  [233000, "3×355 A"],
  [279000, "3×425 A"],
  [329000, "3×500 A"],
  [414000, "3×630 A"],
  [526000, "3×800 A"],
  [555000, "3×850 A"],
];

function DayaTable({ rows, breakerLabel }: { rows: [number, string][]; breakerLabel: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/50 text-left">
            <th className="p-2.5 font-semibold">Daya (VA)</th>
            <th className="p-2.5 font-semibold">{breakerLabel}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([va, brk]) => (
            <tr key={va} className="border-b border-border last:border-0">
              <td className="p-2.5 font-medium">{va.toLocaleString("id-ID")}</td>
              <td className="p-2.5 text-muted-foreground">{brk}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function SloPage() {
  const products = await getProducts();
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "SLO Assistant" }]} />

      <header className="mt-4 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">SLO Assistant</h1>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">
            Sertifikat Laik Operasi (SLO) adalah bukti instalasi listrik Anda aman & layak
            dioperasikan — syarat untuk menyalakan listrik PLN pada bangunan baru.
          </p>
        </div>
      </header>

      <section className="mt-8 max-w-3xl space-y-3 text-sm leading-relaxed text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">Mengapa SLO penting?</h2>
        <p>
          Tanpa SLO, PLN tidak akan menyambung/menyalakan listrik untuk instalasi baru. SLO
          memastikan instalasi sesuai standar <strong>PUIL</strong> &amp; ber-<strong>SNI</strong>,
          sehingga aman dari korsleting, kebakaran, dan sengatan listrik.
        </p>
        <h2 className="text-lg font-bold text-foreground">Yang diperiksa saat SLO</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Sistem <strong>pembumian (grounding)</strong> — tahanan idealnya &lt; 5Ω.</li>
          <li>Ukuran <strong>kabel</strong> sesuai KHA &amp; daya tersambung.</li>
          <li><strong>Proteksi</strong> (MCB/RCBO) terpasang dan tepat rating.</li>
          <li><strong>Tahanan isolasi</strong> diuji dengan alat <strong>megger</strong>.</li>
        </ul>
        <h2 className="text-lg font-bold text-foreground">Alur singkat</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Selesaikan instalasi oleh instalatir/badan usaha terdaftar.</li>
          <li>
            Terbitkan <strong>NIDI</strong> (registrasi instalasi) melalui penyedia terdaftar
            (Misalnya LANGIT/dll).
          </li>
          <li>
            Ajukan pemeriksaan ke <strong>lembaga inspeksi teknik (LIT)</strong> — Misalnya
            PT.PILAR/PPILN.
          </li>
          <li>Inspeksi &amp; uji → terbit SLO → daftar penyambungan ke PLN dengan SLO + NIDI.</li>
        </ol>

        <h2 className="text-lg font-bold text-foreground">NIDI — syarat penting</h2>
        <p>
          <strong>NIDI (Nomor Induk Daftar Instalasi)</strong> adalah nomor registrasi resmi
          instalasi listrik Anda. NIDI diterbitkan melalui badan usaha/penyedia terdaftar
          (Misalnya LANGIT/dll) berdasarkan gambar instalasi dan penanggung jawab teknik
          bersertifikat. <strong>SLO tidak dapat terbit tanpa NIDI</strong> — NIDI memastikan
          instalasi tercatat resmi dan dikerjakan oleh tenaga teknik yang kompeten.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Tabel Daya Tersambung PLN (acuan pengajuan & SLO)</h2>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          Daftar daya standar yang dapat diajukan ke PLN (450 VA – 555 kVA) beserta pembatas
          (MCB/MCCB) idealnya. Saat mengurus SLO, pastikan pembatas &amp; instalasi sesuai daya
          tersambung.
        </p>
        <div className="mt-4 grid items-start gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 flex items-center gap-2 font-bold">
              <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">1 Fasa</span>
              <span className="text-sm font-normal text-muted-foreground">220 V</span>
            </h3>
            <DayaTable rows={DAYA_1_FASA} breakerLabel="Pembatas (MCB)" />
          </div>
          <div>
            <h3 className="mb-2 flex items-center gap-2 font-bold">
              <span className="rounded-md bg-accent/10 px-2 py-0.5 text-xs text-accent">3 Fasa</span>
              <span className="text-sm font-normal text-muted-foreground">380 V</span>
            </h3>
            <DayaTable rows={DAYA_3_FASA} breakerLabel="Pembatas (MCCB)" />
          </div>
        </div>
        <p className="mt-3 max-w-3xl text-xs text-muted-foreground">
          Daya besar (± ≥ 200 kVA) umumnya sambungan <strong>Tegangan Menengah (TM 20 kV)</strong>{" "}
          dengan trafo milik pelanggan; pembatas mengikuti kapasitas trafo. Ketersediaan daya &amp;
          tarif final mengikuti ketentuan PLN yang berlaku.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-bold">Hitung kebutuhan & produk pendukung</h2>
        <SloHelper products={products} />
      </section>
    </div>
  );
}
