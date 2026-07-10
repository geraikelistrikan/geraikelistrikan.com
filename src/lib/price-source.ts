/* ---------------------------------------------------------------------------
   Price source seam (semi-automatic, NOT scraping).

   Pulling LIVE prices by scraping Shopee/Tokopedia/TikTok violates their ToS
   and is fragile (IP blocks, markup changes), so it is intentionally NOT done.
   This defines the plug-point so that when you obtain an official affiliate API
   or a price feed, it drops in here without touching the admin/update code.

   Default source = manual (prices entered by admin or bulk update). Freshness is
   tracked via PriceOffer.updatedAt and surfaced as a "needs update" indicator.
   --------------------------------------------------------------------------- */

export interface PriceUpdate {
  slug: string;
  marketplace: string;
  price: number;
}

export interface PriceSource {
  readonly id: string;
  /** Fetch fresh prices for the given product slugs. Manual source returns []. */
  fetchPrices(slugs: string[]): Promise<PriceUpdate[]>;
}

export const manualPriceSource: PriceSource = {
  id: "manual",
  async fetchPrices() {
    return [];
  },
  // To add a real source later: implement fetchPrices() against an official API
  // and register it in getPriceSource() keyed on process.env.PRICE_SOURCE.
};

export function getPriceSource(): PriceSource {
  // switch (process.env.PRICE_SOURCE) { case "shopee-api": return shopeeApiSource; ... }
  return manualPriceSource;
}

/** Prices older than this many days are flagged as "needs update". */
export const STALE_DAYS = 7;

export function isStale(updatedAt: Date | string, days = STALE_DAYS): boolean {
  const t = typeof updatedAt === "string" ? new Date(updatedAt).getTime() : updatedAt.getTime();
  return Number.isFinite(t) && Date.now() - t > days * 24 * 60 * 60 * 1000;
}

/** Whole days since a timestamp (for display). */
export function daysSince(updatedAt: Date | string): number {
  const t = typeof updatedAt === "string" ? new Date(updatedAt).getTime() : updatedAt.getTime();
  return Math.floor((Date.now() - t) / (24 * 60 * 60 * 1000));
}
