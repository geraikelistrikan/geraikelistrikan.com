import type { MarketplaceId, PriceOffer } from "@/types";
import { affiliateStores } from "@/config/site";

/**
 * Affiliate tags per marketplace. In production set these via env so links
 * carry your real affiliate/creator IDs. Public (NEXT_PUBLIC_) because the
 * outbound links are built on the client.
 */
export const affiliateTags: Record<MarketplaceId, string> = {
  shopee: process.env.NEXT_PUBLIC_AFF_SHOPEE ?? "",
  tiktok: process.env.NEXT_PUBLIC_AFF_TIKTOK ?? "",
  tokopedia: process.env.NEXT_PUBLIC_AFF_TOKOPEDIA ?? "",
  bukalapak: process.env.NEXT_PUBLIC_AFF_BUKALAPAK ?? "",
};

/** Allowed outbound hosts — guards the /api/go redirect against open-redirect abuse. */
export const ALLOWED_REDIRECT_HOSTS = [
  "shopee.co.id",
  "www.shopee.co.id",
  "tokopedia.com",
  "www.tokopedia.com",
  "tiktok.com",
  "www.tiktok.com",
  "vt.tokopedia.com",
  "bukalapak.com",
  "www.bukalapak.com",
  "s.shopee.co.id",
  "shp.ee",
];

const tagParam: Record<MarketplaceId, string> = {
  shopee: "af_id",
  tiktok: "aff",
  tokopedia: "aff_id",
  bukalapak: "aff_id",
};

/** Sub-ID param per marketplace (for conversion attribution in their dashboards). */
const subIdParam: Record<MarketplaceId, string> = {
  shopee: "utm_content",
  tiktok: "utm_content",
  tokopedia: "utm_content",
  bukalapak: "utm_content",
};

/** Append affiliate tag + UTM + sub-id to a destination URL (best-effort, safe). */
export function withTracking(url: string, marketplace: MarketplaceId, subId: string): string {
  try {
    const u = new URL(url);
    const tag = affiliateTags[marketplace];
    if (tag) u.searchParams.set(tagParam[marketplace], tag);
    u.searchParams.set("utm_source", "geraikelistrikan");
    u.searchParams.set("utm_medium", "affiliate");
    u.searchParams.set("utm_campaign", marketplace);
    if (subId) u.searchParams.set(subIdParam[marketplace], subId);
    return u.toString();
  } catch {
    return url;
  }
}

/**
 * First-party tracked link: /api/go logs the click then 302-redirects. The
 * sub-id (product id) is added to both our log and the outbound URL so conversions
 * can be attributed in the marketplace affiliate dashboard.
 */
export function trackedHref(offer: PriceOffer, productId: string): string {
  const dest = withTracking(offer.affiliateUrl, offer.marketplace, productId);
  const params = new URLSearchParams({
    m: offer.marketplace,
    pid: productId,
    sid: productId,
    u: dest,
  });
  return `/api/go?${params.toString()}`;
}

/**
 * Tracked link to your affiliate storefront on a marketplace — for "buy the whole
 * basket in one checkout" flows (protects multi-item commission).
 */
export function storeTrackedHref(marketplace: MarketplaceId, subId = "store"): string {
  const dest = withTracking(affiliateStores[marketplace], marketplace, subId);
  const params = new URLSearchParams({ m: marketplace, pid: "store", sid: subId, u: dest });
  return `/api/go?${params.toString()}`;
}

export function isAllowedRedirect(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return ALLOWED_REDIRECT_HOSTS.includes(host);
  } catch {
    return false;
  }
}
