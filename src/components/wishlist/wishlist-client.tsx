"use client";

import Link from "next/link";
import { Eye, Heart, Minus, Plus, ShoppingCart, Sparkles, Store, Trash2 } from "lucide-react";
import { priceSummary } from "@/data/products";
import { marketplaces } from "@/config/site";
import { trackedHref, storeTrackedHref } from "@/lib/affiliate";
import { formatRupiah } from "@/lib/utils";
import { useStore, useHydrated } from "@/lib/store";
import { ProductCard } from "@/components/product/product-card";
import { ProductVisual } from "@/components/product/product-visual";
import { buttonVariants } from "@/components/ui/button";
import type { MarketplaceId, Product } from "@/types";

function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-10 text-center">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-secondary text-muted-foreground">
        {icon}
      </div>
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      <Link href="/produk" className={buttonVariants({ className: "mt-4" })}>
        Jelajahi Produk
      </Link>
    </div>
  );
}

export function WishlistClient({ products }: { products: Product[] }) {
  const byId = (id: string) => products.find((p) => p.id === id);
  const hydrated = useHydrated();
  const wishlist = useStore((s) => s.wishlist);
  const shoppingList = useStore((s) => s.shoppingList);
  const recentlyViewed = useStore((s) => s.recentlyViewed);
  const setQty = useStore((s) => s.setQty);
  const removeFromShoppingList = useStore((s) => s.removeFromShoppingList);
  const clearShoppingList = useStore((s) => s.clearShoppingList);

  if (!hydrated) {
    return <div className="h-64 animate-pulse rounded-2xl border border-border bg-card/50" />;
  }

  const wishProducts = wishlist.map(byId).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const listItems = shoppingList
    .map((it) => ({ it, product: byId(it.productId) }))
    .filter((x): x is { it: typeof x.it; product: NonNullable<typeof x.product> } => Boolean(x.product));

  // Smart recommendation: group each item at its cheapest marketplace.
  const groups = new Map<MarketplaceId, { items: typeof listItems; subtotal: number }>();
  let grandTotal = 0;
  for (const row of listItems) {
    const best = priceSummary(row.product).best;
    grandTotal += best.price * row.it.qty;
    const g = groups.get(best.marketplace) ?? { items: [], subtotal: 0 };
    g.items.push(row);
    g.subtotal += best.price * row.it.qty;
    groups.set(best.marketplace, g);
  }

  const recentProducts = recentlyViewed.map(byId).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="space-y-14">
      {/* Wishlist */}
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <Heart className="h-5 w-5 text-red-500" /> Wishlist
          <span className="text-sm font-normal text-muted-foreground">({wishProducts.length})</span>
        </h2>
        {wishProducts.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-5 w-5" />}
            title="Wishlist masih kosong"
            desc="Simpan produk favorit Anda dengan menekan ikon hati pada kartu produk."
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {wishProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Shopping list */}
      <section id="daftar-belanja" className="scroll-mt-20">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <ShoppingCart className="h-5 w-5 text-primary" /> Daftar Belanja
            <span className="text-sm font-normal text-muted-foreground">({listItems.length})</span>
          </h2>
          {listItems.length > 0 && (
            <button
              onClick={clearShoppingList}
              className="text-sm text-muted-foreground hover:text-destructive"
            >
              Kosongkan
            </button>
          )}
        </div>

        {listItems.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-5 w-5" />}
            title="Daftar belanja kosong"
            desc="Tambahkan produk ke daftar belanja untuk mendapatkan rekomendasi pembelian termurah."
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            {/* Items */}
            <div className="space-y-3">
              {listItems.map(({ it, product }) => {
                const best = priceSummary(product).best;
                return (
                  <div
                    key={it.productId}
                    className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
                  >
                    <Link href={`/produk/${product.slug}`}>
                      <ProductVisual icon={product.icon} className="h-16 w-16 rounded-lg" iconClassName="h-7 w-7" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link href={`/produk/${product.slug}`} className="line-clamp-1 font-medium hover:text-primary">
                        {product.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {formatRupiah(best.price)} · termurah di {marketplaces[best.marketplace].name}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 rounded-lg border border-border">
                      <button
                        onClick={() => setQty(it.productId, it.qty - 1)}
                        className="grid h-8 w-8 place-items-center rounded-l-lg hover:bg-secondary"
                        aria-label="Kurangi"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{it.qty}</span>
                      <button
                        onClick={() => setQty(it.productId, it.qty + 1)}
                        className="grid h-8 w-8 place-items-center rounded-r-lg hover:bg-secondary"
                        aria-label="Tambah"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromShoppingList(it.productId)}
                      aria-label="Hapus"
                      className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Smart recommendation */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
                <h3 className="flex items-center gap-2 font-semibold">
                  <Sparkles className="h-4 w-4 text-primary" /> Rekomendasi Belanja Termurah
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pisahkan pesanan per-marketplace untuk total terhemat. Buka toko afiliasi agar
                  beberapa item bisa dibeli dalam <strong>satu checkout</strong>:
                </p>
                <div className="mt-3 flex items-baseline justify-between border-b border-border pb-3">
                  <span className="text-sm text-muted-foreground">Estimasi total</span>
                  <span className="text-xl font-extrabold">{formatRupiah(grandTotal)}</span>
                </div>

                <div className="mt-3 space-y-3">
                  {[...groups.entries()].map(([mp, g]) => (
                    <div key={mp} className="rounded-xl border border-border bg-card p-3">
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-bold ${marketplaces[mp].textClass}`}>
                          {marketplaces[mp].name}
                        </span>
                        <span className="text-sm font-semibold">{formatRupiah(g.subtotal)}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {g.items.length} item termurah di sini
                      </p>
                      <div className="mt-2 space-y-1.5">
                        {g.items.map(({ it, product }) => {
                          const best = priceSummary(product).best;
                          return (
                            <a
                              key={it.productId}
                              href={trackedHref(best, product.id)}
                              target="_blank"
                              rel="nofollow sponsored noopener"
                              className="flex items-center justify-between gap-2 text-xs hover:text-primary"
                            >
                              <span className="truncate">
                                {it.qty}× {product.name}
                              </span>
                              <span className="shrink-0 font-medium">Beli →</span>
                            </a>
                          );
                        })}
                      </div>
                      <a
                        href={storeTrackedHref(mp)}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        className={buttonVariants({
                          size: "sm",
                          variant: "outline",
                          className: "mt-2.5 w-full",
                        })}
                      >
                        <Store className="h-3.5 w-3.5" /> Buka toko di {marketplaces[mp].name}
                      </a>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-muted-foreground">
                  Tautan diarahkan ke marketplace mitra (afiliasi).
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Recently viewed */}
      {recentProducts.length > 0 && (
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
            <Eye className="h-5 w-5 text-muted-foreground" /> Baru Dilihat
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
