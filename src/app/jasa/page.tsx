import type { Metadata } from "next";
import Link from "next/link";
import { Wrench, UserPlus, ChevronRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { services } from "@/config/services";
import {
  getServiceCounts,
  getFeaturedTechnicians,
  countApprovedTechnicians,
} from "@/lib/technicians";
import { Icon } from "@/components/icon";
import { TechnicianCard } from "@/components/technicians/technician-card";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Cari Teknisi Listrik Terdekat",
  description:
    "Temukan teknisi listrik tepercaya untuk instalasi rumah, pasang/tambah daya PLN, home charging, grounding, SLO, panel surya, penangkal petir, industri, dan genset. Hubungi langsung via WhatsApp.",
  path: "/jasa",
});

export default async function JasaPage() {
  const [counts, featured, total] = await Promise.all([
    getServiceCounts(),
    getFeaturedTechnicians(),
    countApprovedTechnicians(),
  ]);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Cari Teknisi" }]} />

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
            <Wrench className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Cari Teknisi</h1>
            <p className="mt-1.5 max-w-2xl text-muted-foreground">
              Temukan teknisi listrik tepercaya sesuai kebutuhan Anda{total > 0 ? ` (${total} teknisi terdaftar)` : ""} —
              hubungi langsung via WhatsApp.
            </p>
          </div>
        </div>
        <Link href="/jasa/daftar" className={buttonVariants({ size: "lg" })}>
          <UserPlus className="h-4 w-4" /> Daftar sebagai Teknisi
        </Link>
      </header>

      {/* Service categories */}
      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold">Pilih layanan</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Link
              key={s.slug}
              href={`/jasa/${s.slug}`}
              className="group flex items-start gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                <Icon name={s.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center justify-between gap-2 font-semibold">
                  {s.label}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </p>
                <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
                <p className="mt-1.5 text-xs font-medium text-primary">
                  {counts[s.slug] ?? 0} teknisi tersedia
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured technicians */}
      {featured.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-bold">Teknisi pilihan</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((t) => (
              <TechnicianCard key={t.id} technician={t} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-12 rounded-2xl border border-dashed border-border p-6 text-center">
        <h2 className="text-lg font-bold">Anda seorang teknisi listrik?</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          Daftarkan jasa Anda gratis dan dapatkan pelanggan dari seluruh Indonesia.
        </p>
        <Link href="/jasa/daftar" className={`${buttonVariants({ size: "lg" })} mt-4`}>
          <UserPlus className="h-4 w-4" /> Daftar Sekarang
        </Link>
      </section>
    </div>
  );
}
