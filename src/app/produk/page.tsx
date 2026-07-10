import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { priceSummary } from "@/data/products";
import { getProducts, getCategories, getCategoryBySlug } from "@/lib/repo";
import { ProductGrid } from "@/components/product/product-grid";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata, breadcrumbLd, itemListLd } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

export const metadata: Metadata = buildMetadata({
  title: "Katalog Produk Listrik",
  description:
    "Jelajahi & banding harga produk kelistrikan dari Shopee, TikTok Shop, Tokopedia, dan Bukalapak. MCB, kabel, panel surya, lampu LED, dan lainnya.",
  path: "/produk",
});

type SP = { q?: string; kategori?: string; sort?: string };

const sortOptions = [
  { key: "relevan", label: "Paling Relevan" },
  { key: "termurah", label: "Harga Termurah" },
  { key: "termahal", label: "Harga Tertinggi" },
  { key: "rating", label: "Rating Tertinggi" },
  { key: "trending", label: "Trending" },
];

function buildHref(base: SP, patch: Partial<SP>): string {
  const merged = { ...base, ...patch };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.kategori) params.set("kategori", merged.kategori);
  if (merged.sort && merged.sort !== "relevan") params.set("sort", merged.sort);
  const qs = params.toString();
  return qs ? `/produk?${qs}` : "/produk";
}

function filterAndSort(all: Product[], sp: SP): Product[] {
  let list = [...all];
  if (sp.kategori) list = list.filter((p) => p.category === sp.kategori);
  if (sp.q) {
    const t = sp.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(t) ||
        p.brand.toLowerCase().includes(t) ||
        p.tags.some((tag) => tag.includes(t)),
    );
  }
  switch (sp.sort) {
    case "termurah":
      list.sort((a, b) => priceSummary(a).lowest - priceSummary(b).lowest);
      break;
    case "termahal":
      list.sort((a, b) => priceSummary(b).lowest - priceSummary(a).lowest);
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating);
      break;
    case "trending":
      list.sort((a, b) => Number(b.trending ?? 0) - Number(a.trending ?? 0));
      break;
    default:
      list.sort(
        (a, b) =>
          Number(b.featured ?? 0) + Number(b.trending ?? 0) -
          (Number(a.featured ?? 0) + Number(a.trending ?? 0)),
      );
  }
  return list;
}

export default async function ProdukPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [all, categories] = await Promise.all([getProducts(), getCategories()]);
  const activeCat = sp.kategori ? await getCategoryBySlug(sp.kategori) : undefined;
  const list = filterAndSort(all, sp);
  const sort = sp.sort ?? "relevan";

  return (
    <div className="container-page py-8">
      <Breadcrumbs
        items={[
          { name: "Beranda", href: "/" },
          { name: "Produk", href: "/produk" },
          ...(activeCat ? [{ name: activeCat.name }] : []),
        ]}
      />

      <div className="mt-4">
        <h1 className="text-3xl font-extrabold tracking-tight">
          {activeCat ? activeCat.name : "Katalog Produk Listrik"}
        </h1>
        <p className="mt-1.5 max-w-2xl text-muted-foreground">
          {activeCat
            ? activeCat.description
            : "Banding harga produk kelistrikan lintas marketplace dan temukan penawaran terbaik."}
        </p>
      </div>

      {/* Search */}
      <form action="/produk" className="mt-6">
        {sp.kategori && <input type="hidden" name="kategori" value={sp.kategori} />}
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="q"
            type="search"
            defaultValue={sp.q ?? ""}
            placeholder="Cari produk, merk, atau kategori…"
            className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-3 outline-none transition-colors focus:border-primary"
          />
        </div>
      </form>

      {/* Category chips */}
      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={buildHref(sp, { kategori: undefined })}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            !sp.kategori
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border hover:bg-secondary",
          )}
        >
          Semua
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={buildHref(sp, { kategori: c.slug })}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              sp.kategori === c.slug
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border hover:bg-secondary",
            )}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {/* Sort + count */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
        <p className="text-sm text-muted-foreground">
          Menampilkan <span className="font-semibold text-foreground">{list.length}</span> produk
          {sp.q && (
            <>
              {" "}untuk “<span className="font-semibold text-foreground">{sp.q}</span>”
            </>
          )}
        </p>
        <div className="flex items-center gap-2 overflow-x-auto">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted-foreground" />
          {sortOptions.map((o) => (
            <Link
              key={o.key}
              href={buildHref(sp, { sort: o.key })}
              className={cn(
                "shrink-0 rounded-lg px-2.5 py-1 text-sm transition-colors",
                sort === o.key
                  ? "bg-secondary font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {o.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <ProductGrid products={list} />
      </div>

      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Produk", path: "/produk" },
          ]),
          itemListLd(list),
        ]}
      />
    </div>
  );
}
