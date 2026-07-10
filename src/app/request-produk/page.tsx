import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { ProductRequestForm } from "@/components/forms/product-request-form";

export const metadata: Metadata = buildMetadata({
  title: "Request Produk — Cari produk yang belum ada?",
  description:
    "Tidak menemukan produk kelistrikan yang Anda cari? Kirim permintaan produk (nama, merk, spesifikasi) dan kami pertimbangkan untuk menambahkannya ke katalog.",
  path: "/request-produk",
});

export default function RequestProductPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Request Produk" }]} />

      <header className="mt-4 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
          <PackageSearch className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Request Produk</h1>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">
            Belum menemukan produk yang Anda cari? Beri tahu kami — permintaan Anda membantu kami
            melengkapi katalog dan menemukan penawaran terbaik di marketplace.
          </p>
        </div>
      </header>

      <div className="mt-8 max-w-2xl">
        <ProductRequestForm />
      </div>
    </div>
  );
}
