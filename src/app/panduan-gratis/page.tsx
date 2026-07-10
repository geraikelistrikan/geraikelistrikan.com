import type { Metadata } from "next";
import { BookOpen, Check } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { LeadMagnetForm } from "@/components/forms/lead-magnet-form";

export const metadata: Metadata = buildMetadata({
  title: "Panduan Instalasi Listrik Rumah Aman (PDF Gratis)",
  description:
    "Unduh gratis: Panduan Instalasi Listrik Rumah Aman — checklist MCB, kabel, grounding, dan keselamatan sesuai PUIL/SNI. Cukup masukkan email Anda.",
  path: "/panduan-gratis",
});

const isi = [
  "Cara menghitung kebutuhan daya & memilih MCB yang tepat",
  "Panduan ukuran kabel sesuai KHA (anti panas & korslet)",
  "Pentingnya grounding/arde & syarat SLO",
  "Checklist keselamatan instalasi rumah (PUIL/SNI)",
  "Kesalahan umum instalasi yang harus dihindari",
];

export default function PanduanGratisPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Panduan Gratis" }]} />

      <div className="mt-4 grid items-start gap-10 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <BookOpen className="h-3.5 w-3.5" /> eBook Gratis
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Panduan Instalasi Listrik <span className="text-gradient">Rumah Aman</span>
          </h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            Ringkasan praktis dari teknisi: dari menghitung daya, memilih MCB & kabel, hingga
            grounding dan keselamatan. Cocok untuk pemilik rumah maupun teknisi pemula.
          </p>
          <ul className="mt-6 space-y-2.5">
            {isi.map((x) => (
              <li key={x} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                {x}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-card/50 p-6">
          <h2 className="text-lg font-bold">Unduh PDF gratis</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Masukkan email — tautan unduh muncul seketika.
          </p>
          <div className="mt-4">
            <LeadMagnetForm />
          </div>
        </div>
      </div>
    </div>
  );
}
