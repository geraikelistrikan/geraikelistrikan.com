import type { Metadata } from "next";
import { CompareTool } from "@/components/comparison/compare-tool";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { getProducts } from "@/lib/repo";

export const metadata: Metadata = buildMetadata({
  title: "Bandingkan Produk Listrik",
  description:
    "Bandingkan spesifikasi, harga, dan rating produk kelistrikan berdampingan untuk memilih yang paling tepat sebelum membeli.",
  path: "/bandingkan",
});

export default async function BandingkanPage() {
  const products = await getProducts();
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Bandingkan" }]} />
      <header className="mt-4 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Bandingkan Produk</h1>
        <p className="mt-2 text-muted-foreground">
          Adu spesifikasi, harga terendah, dan rating beberapa produk sekaligus. Tambahkan hingga 4
          produk.
        </p>
      </header>
      <div className="mt-8">
        <CompareTool products={products} />
      </div>
    </div>
  );
}
