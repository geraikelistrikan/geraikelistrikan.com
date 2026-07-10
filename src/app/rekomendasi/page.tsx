import type { Metadata } from "next";
import { Wand2 } from "lucide-react";
import { ProjectBuilder } from "@/components/finder/project-builder";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { getProducts } from "@/lib/repo";

export const metadata: Metadata = buildMetadata({
  title: "Project Builder — Perencana Belanja Listrik",
  description:
    "Masukkan daya, jumlah AC, lampu, dan stopkontak — Project Builder menyusun daftar belanja listrik lengkap (MCB, kabel, proteksi) dengan jumlah dan estimasi biaya, siap checkout satu toko.",
  path: "/rekomendasi",
});

export default async function RekomendasiPage() {
  const products = await getProducts();
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Project Builder" }]} />

      <header className="mt-4 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
          <Wand2 className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Project Builder</h1>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">
            Masukkan profil instalasi Anda — kami susun <strong>daftar belanja lengkap dengan jumlah</strong>{" "}
            (MCB, kabel, proteksi, lampu, stopkontak), ukuran proteksi utama, estimasi biaya, dan link
            belanja satu toko.
          </p>
        </div>
      </header>

      <div className="mt-8">
        <ProjectBuilder products={products} />
      </div>
    </div>
  );
}
