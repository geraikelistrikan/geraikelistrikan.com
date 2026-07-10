"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Fires a GA4 `affiliate_click` event whenever a tracked affiliate link
 * (`/api/go?...`) is clicked, anywhere on the site. No-op until GA is loaded
 * (after cookie consent), so it's safe with analytics disabled. Marketplace and
 * product id are read from the link's query params.
 */
export function AffiliateTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as HTMLElement | null)?.closest?.('a[href*="/api/go"]') as
        | HTMLAnchorElement
        | null;
      if (!el || typeof window.gtag !== "function") return;
      try {
        const u = new URL(el.href, location.origin);
        window.gtag("event", "affiliate_click", {
          marketplace: u.searchParams.get("m") ?? "unknown",
          product: u.searchParams.get("pid") ?? "unknown",
        });
      } catch {
        /* ignore */
      }
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
