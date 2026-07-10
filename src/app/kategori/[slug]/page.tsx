import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { getCategories, getCategoryBySlug, getProductsByCategory } from "@/lib/repo";
import { priceSummary } from "@/data/products";
import { ProductGrid } from "@/components/product/product-grid";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata, breadcrumbLd, itemListLd } from "@/lib/seo";

export async function generateStaticParams() {
  const cats = await getCategories();
  return cats.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return buildMetadata({ title: "Kategori tidak ditemukan", path: `/kategori/${slug}` });
  return buildMetadata({
    title: cat.name,
    description: `Banding harga ${cat.name.toLowerCase()} dari Shopee, TikTok Shop, Tokopedia & Bukalapak. ${cat.description}`,
    path: `/kategori/${slug}`,
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) notFound();

  const products = (await getProductsByCategory(slug)).sort(
    (a, b) => priceSummary(a).lowest - priceSummary(b).lowest,
  );

  return (
    <div className="container-page py-8">
      <Breadcrumbs
        items={[
          { name: "Beranda", href: "/" },
          { name: "Kategori", href: "/kategori" },
          { name: cat.name },
        ]}
      />

      <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{cat.name}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{cat.description}</p>
        </div>
        <Link href={`/produk?kategori=${slug}`} className={buttonVariants({ variant: "outline" })}>
          <SlidersHorizontal className="h-4 w-4" /> Filter & cari
        </Link>
      </header>

      <p className="mt-5 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{products.length}</span> produk, diurutkan
        dari harga termurah.
      </p>

      <div className="mt-4">
        <ProductGrid products={products} />
      </div>

      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Kategori", path: "/kategori" },
            { name: cat.name, path: `/kategori/${slug}` },
          ]),
          itemListLd(products),
        ]}
      />
    </div>
  );
}
