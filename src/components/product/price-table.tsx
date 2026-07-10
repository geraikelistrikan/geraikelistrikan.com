import { AlertTriangle, ExternalLink, Star } from "lucide-react";
import type { Product } from "@/types";
import { marketplaces } from "@/config/site";
import { trackedHref } from "@/lib/affiliate";
import { cn, formatRupiah, formatCompact, formatDateID, discountPercent } from "@/lib/utils";
import { isStale } from "@/lib/price-source";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

/** Marketplace price comparison with first-party tracked affiliate buttons. */
export function PriceTable({ product }: { product: Product }) {
  // In-stock offers first, then by price.
  const sorted = [...product.offers].sort(
    (a, b) => Number(b.inStock !== false) - Number(a.inStock !== false) || a.price - b.price,
  );
  const updated = product.offers
    .map((o) => o.updatedAt)
    .filter((d): d is string => Boolean(d))
    .sort()
    .pop();
  const stale = updated ? isStale(updated) : false;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <Badge variant="muted">Harga indikatif</Badge>
        {updated && (
          <span className="text-xs text-muted-foreground">
            Diperbarui {formatDateID(updated)}
          </span>
        )}
      </div>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {sorted.map((offer, i) => {
          const m = marketplaces[offer.marketplace];
          const outOfStock = offer.inStock === false;
          const best = i === 0 && !outOfStock;
          const disc = offer.originalPrice ? discountPercent(offer.originalPrice, offer.price) : 0;
          return (
            <div
              key={offer.marketplace}
              className={cn(
                "flex items-center gap-3 border-b border-border p-3 last:border-b-0 sm:gap-4 sm:p-4",
                best && "bg-success/5",
                outOfStock && "opacity-60",
              )}
            >
              <div className="w-20 shrink-0 sm:w-28">
                <span className={cn("text-sm font-bold", m.textClass)}>{m.name}</span>
                {offer.isOfficial && (
                  <span className="block text-[10px] text-muted-foreground">Official Store</span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-base font-extrabold tracking-tight sm:text-lg">
                    {formatRupiah(offer.price)}
                  </span>
                  {disc > 0 && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatRupiah(offer.originalPrice!)}
                    </span>
                  )}
                  {best && <Badge variant="success">Termurah</Badge>}
                  {outOfStock && <Badge variant="muted">Stok habis</Badge>}
                </div>
                <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                  {offer.rating != null && (
                    <span className="flex items-center gap-0.5">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {offer.rating}
                    </span>
                  )}
                  {offer.sold != null && <span>{formatCompact(offer.sold)} terjual</span>}
                </div>
              </div>

              {outOfStock ? (
                <span
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "pointer-events-none",
                  })}
                >
                  Habis
                </span>
              ) : (
                <a
                  href={trackedHref(offer, product.id)}
                  target="_blank"
                  rel="nofollow sponsored noopener"
                  className={buttonVariants({ variant: best ? "primary" : "outline", size: "sm" })}
                >
                  <span className="hidden sm:inline">Beli</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          );
        })}
      </div>
      {stale && (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Harga mungkin sudah berubah sejak pembaruan terakhir — cek harga terkini di marketplace.
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        Harga bersifat <strong>indikatif</strong>
        {updated ? ` (diperbarui ${formatDateID(updated)})` : ""} dan dapat berubah sewaktu-waktu.
        Harga final mengikuti marketplace — selalu cek sebelum membeli.
      </p>
    </div>
  );
}
