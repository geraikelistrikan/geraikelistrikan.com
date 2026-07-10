import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, ShieldCheck, Star, Store } from "lucide-react";
import { priceSummary } from "@/data/products";
import {
  getProductBySlug,
  getProductsByCategory,
  getProducts,
  getCategoryBySlug,
  getApprovedReviews,
} from "@/lib/repo";
import { marketplaces } from "@/config/site";
import { trackedHref } from "@/lib/affiliate";
import { buildMetadata, breadcrumbLd, productLd } from "@/lib/seo";
import { formatRupiah, discountPercent, youtubeEmbed, slugify } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ProductGallery } from "@/components/product/gallery";
import { ProductGrid } from "@/components/product/product-grid";
import { PriceTable } from "@/components/product/price-table";
import { WishlistButton } from "@/components/product/wishlist-button";
import { AddToListButton } from "@/components/product/add-to-list-button";
import { TrackRecentlyViewed } from "@/components/product/track-recently-viewed";
import { Reviews } from "@/components/product/reviews";
import { ProductInsight } from "@/components/product/product-insight";
import { PriceAlertForm } from "@/components/product/price-alert-form";
import { JsonLd } from "@/components/seo/json-ld";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return buildMetadata({ title: "Produk tidak ditemukan", path: `/produk/${slug}` });
  return buildMetadata({
    title: product.name,
    description: product.shortDescription,
    path: `/produk/${slug}`,
    keywords: [product.name, product.brand, ...product.tags],
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const summary = priceSummary(product);
  const best = summary.best;
  const bestMp = marketplaces[best.marketplace];
  const disc = best.originalPrice ? discountPercent(best.originalPrice, best.price) : 0;
  const category = await getCategoryBySlug(product.category);
  const related = (await getProductsByCategory(product.category))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);
  const reviews = await getApprovedReviews(product.id);

  return (
    <div className="container-page py-8">
      <Breadcrumbs
        items={[
          { name: "Beranda", href: "/" },
          { name: "Produk", href: "/produk" },
          ...(category ? [{ name: category.name, href: `/kategori/${category.slug}` }] : []),
          { name: product.name },
        ]}
      />

      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        {/* Visual */}
        <div>
          <div className="relative">
            <ProductGallery images={product.images ?? []} icon={product.icon} />
            {disc > 0 && (
              <Badge variant="accent" className="absolute left-4 top-4 z-10 text-sm font-bold">
                Hemat {disc}%
              </Badge>
            )}
            <WishlistButton productId={product.id} className="absolute right-4 top-4 z-10 h-10 w-10" />
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">
            <Store className="h-4 w-4 text-primary" />
            Tersedia di {product.offers.length} marketplace — banding harga di bawah.
          </div>
        </div>

        {/* Info */}
        <div>
          {category && (
            <Link href={`/kategori/${category.slug}`}>
              <Badge variant="primary">{category.name}</Badge>
            </Link>
          )}
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{product.name}</h1>
          <p className="mt-1 text-muted-foreground">
            oleh{" "}
            <Link
              href={`/merk/${slugify(product.brand)}`}
              className="font-medium text-foreground hover:text-primary"
            >
              {product.brand}
            </Link>
          </p>

          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold">{product.rating}</span>
            </span>
            <span className="text-muted-foreground">
              ({product.reviewCount.toLocaleString("id-ID")} ulasan)
            </span>
          </div>

          <p className="mt-4 text-muted-foreground">{product.shortDescription}</p>

          <div className="mt-5 rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Harga mulai dari</p>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black tracking-tight">{formatRupiah(summary.lowest)}</span>
              {best.originalPrice && (
                <span className="text-muted-foreground line-through">
                  {formatRupiah(best.originalPrice)}
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1 text-sm font-medium text-success">
              <ShieldCheck className="h-4 w-4" />
              Termurah di {bestMp.name}
              {summary.highest > summary.lowest && (
                <span className="text-muted-foreground">
                  {" "}· hemat {formatRupiah(summary.highest - summary.lowest)} vs termahal
                </span>
              )}
            </p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <a
                href={trackedHref(best, product.id)}
                target="_blank"
                rel="nofollow sponsored noopener"
                className={buttonVariants({ size: "lg", className: "flex-1" })}
              >
                Beli di {bestMp.name} <ExternalLink className="h-4 w-4" />
              </a>
              <AddToListButton productId={product.id} size="lg" />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Tautan diarahkan ke marketplace mitra. Kami bisa memperoleh komisi tanpa biaya tambahan
              untuk Anda.
            </p>
            <PriceAlertForm slug={product.slug} />
          </div>
        </div>
      </div>

      {product.videoUrl && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Video Produk</h2>
          {youtubeEmbed(product.videoUrl) ? (
            <iframe
              className="aspect-video w-full rounded-2xl border border-border"
              src={youtubeEmbed(product.videoUrl)!}
              title="Video produk"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video controls className="aspect-video w-full rounded-2xl border border-border bg-black">
              <source src={product.videoUrl} />
            </video>
          )}
        </section>
      )}

      {/* Price comparison */}
      <section className="mt-12">
        <h2 className="mb-4 text-xl font-bold">Banding Harga di Marketplace</h2>
        <PriceTable product={product} />
      </section>

      {/* Specs + description */}
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 text-xl font-bold">Spesifikasi</h2>
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border">
            {product.specs.map((s) => (
              <div key={s.label} className="flex justify-between gap-4 bg-card p-3.5">
                <dt className="text-sm text-muted-foreground">{s.label}</dt>
                <dd className="text-right text-sm font-medium">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className="mb-4 text-xl font-bold">Deskripsi</h2>
          <div className="space-y-3 text-muted-foreground">
            {product.description.split("\n\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {product.tags.map((t) => (
              <Badge key={t} variant="muted">
                #{t}
              </Badge>
            ))}
          </div>
        </section>
      </div>

      {/* Auto/AI review insight */}
      <div className="mt-12">
        <ProductInsight product={product} />
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-xl font-bold">Produk Terkait</h2>
          <ProductGrid products={related} />
        </section>
      )}

      <Reviews reviews={reviews} productSlug={product.slug} />

      <TrackRecentlyViewed productId={product.id} />
      <JsonLd
        data={[
          productLd(product),
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Produk", path: "/produk" },
            { name: product.name, path: `/produk/${product.slug}` },
          ]),
        ]}
      />
    </div>
  );
}
