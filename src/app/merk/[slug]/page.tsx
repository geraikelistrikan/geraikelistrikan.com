import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBrands, getProductsByBrand } from "@/lib/repo";
import { priceSummary } from "@/data/products";
import { ProductGrid } from "@/components/product/product-grid";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata, breadcrumbLd, itemListLd } from "@/lib/seo";

export async function generateStaticParams() {
  const brands = await getBrands();
  return brands.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = (await getBrands()).find((b) => b.slug === slug);
  if (!brand) return buildMetadata({ title: "Merk tidak ditemukan", path: `/merk/${slug}` });
  return buildMetadata({
    title: `Produk ${brand.name}`,
    description: `Banding harga produk ${brand.name} dari Shopee, TikTok Shop, Tokopedia & Bukalapak — temukan penawaran terbaik.`,
    path: `/merk/${slug}`,
  });
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const brand = (await getBrands()).find((b) => b.slug === slug);
  if (!brand) notFound();

  const products = (await getProductsByBrand(brand.name)).sort(
    (a, b) => priceSummary(a).lowest - priceSummary(b).lowest,
  );

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Merk" }, { name: brand.name }]} />
      <header className="mt-4">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Produk {brand.name}</h1>
        <p className="mt-2 text-muted-foreground">
          {products.length} produk dari {brand.name}, diurutkan dari harga termurah.
        </p>
      </header>
      <div className="mt-6">
        <ProductGrid products={products} />
      </div>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: brand.name, path: `/merk/${slug}` },
          ]),
          itemListLd(products),
        ]}
      />
    </div>
  );
}
