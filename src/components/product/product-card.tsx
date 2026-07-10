import Link from "next/link";
import { Star, TrendingUp } from "lucide-react";
import type { Product } from "@/types";
import { priceSummary } from "@/data/products";
import { formatRupiah, discountPercent } from "@/lib/utils";
import { isStale } from "@/lib/price-source";
import { Badge } from "@/components/ui/badge";
import { ProductVisual } from "./product-visual";
import { WishlistButton } from "./wishlist-button";
import { AddToListButton } from "./add-to-list-button";

export function ProductCard({ product }: { product: Product }) {
  const summary = priceSummary(product);
  const disc = summary.best.originalPrice
    ? discountPercent(summary.best.originalPrice, summary.best.price)
    : 0;
  const updated = product.offers
    .map((o) => o.updatedAt)
    .filter((d): d is string => Boolean(d))
    .sort()
    .pop();
  const stale = updated ? isStale(updated) : false;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5">
      <Link href={`/produk/${product.slug}`} className="relative block aspect-square overflow-hidden">
        {product.images && product.images.length > 0 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <ProductVisual icon={product.icon} className="h-full w-full" iconClassName="h-20 w-20" />
        )}
        {disc > 0 && (
          <Badge variant="accent" className="absolute left-2 top-2 font-bold">
            -{disc}%
          </Badge>
        )}
        {product.trending && (
          <Badge variant="primary" className="absolute bottom-2 left-2 bg-background/80 backdrop-blur">
            <TrendingUp className="h-3 w-3" /> Trending
          </Badge>
        )}
      </Link>
      <WishlistButton productId={product.id} className="absolute right-2 top-2" />

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-muted-foreground">{product.brand}</p>
        <Link
          href={`/produk/${product.slug}`}
          className="mt-1 line-clamp-2 font-semibold leading-snug hover:text-primary"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-foreground">{product.rating}</span>
          <span>({product.reviewCount.toLocaleString("id-ID")})</span>
        </div>

        <div className="mt-3">
          <p className="text-[11px] text-muted-foreground">Mulai dari</p>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight">
              {formatRupiah(summary.lowest)}
            </span>
            {summary.best.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {formatRupiah(summary.best.originalPrice)}
              </span>
            )}
          </div>
          <p
            className={`mt-0.5 text-[11px] ${
              stale ? "text-amber-600 dark:text-amber-500" : "text-muted-foreground"
            }`}
          >
            {stale
              ? "Harga mungkin berubah — cek di toko"
              : `Indikatif · banding ${product.offers.length} marketplace`}
          </p>
        </div>

        <div className="mt-auto pt-4">
          <AddToListButton productId={product.id} full />
        </div>
      </div>
    </div>
  );
}
