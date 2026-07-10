import type { Metadata } from "next";
import Link from "next/link";
import { UserPlus, Check } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { TechnicianRegisterForm } from "@/components/technicians/technician-register-form";

export const metadata: Metadata = buildMetadata({
  title: "Daftar sebagai Teknisi Listrik",
  description:
    "Daftarkan jasa Anda gratis di direktori teknisi Gerai Kelistrikan — instalasi rumah, PLN, home charging, grounding, SLO, panel surya, dan lainnya. Dapatkan pelanggan baru.",
  path: "/jasa/daftar",
});

const benefits = [
  "Gratis — tampil di direktori teknisi sesuai layanan Anda",
  "Pelanggan menghubungi langsung via WhatsApp Anda",
  "Jangkau pemilik rumah, kontraktor, & industri se-Indonesia",
];

export default function DaftarTeknisiPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs
        items={[
          { name: "Beranda", href: "/" },
          { name: "Cari Teknisi", href: "/jasa" },
          { name: "Daftar Teknisi" },
        ]}
      />

      <div className="mt-4 grid items-start gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <UserPlus className="h-3.5 w-3.5" /> Pendaftaran Teknisi
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
            Daftar sebagai <span className="text-gradient">Teknisi</span>
          </h1>
          <p className="mt-3 text-muted-foreground">
            Punya keahlian kelistrikan? Daftarkan jasa Anda dan terhubung dengan pelanggan yang
            membutuhkan.
          </p>
          <ul className="mt-6 space-y-2.5">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                {b}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-muted-foreground">
            Pendaftaran ditinjau admin sebelum tampil (mencegah spam). Lihat juga{" "}
            <Link href="/jasa" className="text-primary hover:underline">
              daftar layanan
            </Link>
            .
          </p>
        </div>

        <TechnicianRegisterForm />
      </div>
    </div>
  );
}
