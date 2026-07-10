import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { calculators } from "@/lib/calculators";
import { Icon } from "@/components/icon";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Kalkulator Listrik Gratis",
  description:
    "6 kalkulator listrik praktis: konversi kW↔VA, ukuran kabel, sizing MCB, panel surya, dan estimasi beban & biaya listrik bulanan.",
  path: "/kalkulator",
});

export default function KalkulatorPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Kalkulator" }]} />

      <header className="mt-4 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Kalkulator Listrik</h1>
        <p className="mt-2 text-muted-foreground">
          Alat bantu hitung gratis untuk teknisi, kontraktor, dan pemilik rumah. Akurat, cepat, dan
          tanpa perlu daftar.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {calculators.map((c) => (
          <Link
            key={c.slug}
            href={`/kalkulator/${c.slug}`}
            className="group flex flex-col rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
          >
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
              <Icon name={c.icon} className="h-6 w-6" />
            </span>
            <h2 className="mt-4 font-bold">{c.title}</h2>
            <p className="mt-1 flex-1 text-sm text-muted-foreground">{c.description}</p>
            <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-primary">
              Buka kalkulator
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
