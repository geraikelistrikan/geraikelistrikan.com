import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, UserPlus, Users } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { serviceBySlug } from "@/config/services";
import { getTechniciansByService } from "@/lib/technicians";
import { TechnicianCard } from "@/components/technicians/technician-card";
import { Icon } from "@/components/icon";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ service: string }>;
}): Promise<Metadata> {
  const { service } = await params;
  const s = serviceBySlug(service);
  if (!s) return {};
  return buildMetadata({
    title: `Jasa ${s.label} — Cari Teknisi`,
    description: `Daftar teknisi ${s.label} tepercaya. ${s.description} Hubungi langsung via WhatsApp.`,
    path: `/jasa/${s.slug}`,
  });
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service } = await params;
  const s = serviceBySlug(service);
  if (!s) notFound();

  const techs = await getTechniciansByService(service);

  return (
    <div className="container-page py-8">
      <Breadcrumbs
        items={[
          { name: "Beranda", href: "/" },
          { name: "Cari Teknisi", href: "/jasa" },
          { name: s.label },
        ]}
      />

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
            <Icon name={s.icon} className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Jasa {s.label}</h1>
            <p className="mt-1.5 max-w-2xl text-muted-foreground">{s.description}</p>
          </div>
        </div>
        <Link href="/jasa/daftar" className={buttonVariants({ variant: "outline" })}>
          <UserPlus className="h-4 w-4" /> Daftar Teknisi
        </Link>
      </header>

      <div className="mt-8">
        {techs.length === 0 ? (
          <div className="grid place-items-center rounded-2xl border border-dashed border-border py-16 text-center">
            <Users className="h-8 w-8 text-muted-foreground" />
            <p className="mt-3 font-medium">Belum ada teknisi untuk layanan ini</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Anda teknisi {s.label}?{" "}
              <Link href="/jasa/daftar" className="text-primary hover:underline">
                Daftar di sini
              </Link>{" "}
              dan jadilah yang pertama.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{techs.length} teknisi tersedia</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {techs.map((t) => (
                <TechnicianCard key={t.id} technician={t} contextService={s.slug} />
              ))}
            </div>
          </>
        )}
      </div>

      <Link
        href="/jasa"
        className="mt-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Semua layanan
      </Link>
    </div>
  );
}
