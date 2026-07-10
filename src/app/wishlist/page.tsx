import type { Metadata } from "next";
import { WishlistClient } from "@/components/wishlist/wishlist-client";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { getProducts } from "@/lib/repo";

export const metadata: Metadata = buildMetadata({
  title: "Wishlist & Daftar Belanja",
  description:
    "Kelola produk favorit dan daftar belanja Anda. Dapatkan rekomendasi pembelian termurah per-marketplace.",
  path: "/wishlist",
});

export default async function WishlistPage() {
  const products = await getProducts();
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Wishlist & Daftar Belanja" }]} />
      <header className="mt-4">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Wishlist & Daftar Belanja
        </h1>
        <p className="mt-2 text-muted-foreground">
          Produk favorit, daftar belanja, dan rekomendasi pembelian termurah dalam satu tempat.
        </p>
      </header>
      <div className="mt-8">
        <WishlistClient products={products} />
      </div>
    </div>
  );
}
