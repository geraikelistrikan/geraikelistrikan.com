import type { Metadata } from "next";
import { CategoryGrid } from "@/components/home/category-grid";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Semua Kategori Produk Listrik",
  description:
    "Jelajahi semua kategori produk kelistrikan — MCB, kabel, panel surya, lampu, alat ukur, dan lainnya. Banding harga lintas marketplace.",
  path: "/kategori",
});

export default function KategoriIndexPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Kategori" }]} />
      <header className="mt-4 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Kategori Produk</h1>
        <p className="mt-2 text-muted-foreground">
          Pilih kategori untuk melihat produk dan membandingkan harganya antar-marketplace.
        </p>
      </header>
      <div className="mt-8">
        <CategoryGrid />
      </div>
    </div>
  );
}
