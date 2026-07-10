import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 300;

const UA =
  "Mozilla/5.0 (compatible; GeraiKelistrikanLinkBot/1.0; +https://www.geraikelistrikan.com)";

/**
 * Best-effort affiliate link checker. CONSERVATIVE by design: marketplaces often
 * block bots (403/429) or return JS soft-404s, so we only flag CLEAR failures —
 * 404, 410, 5xx, or network/DNS/timeout. 401/403/429 are treated as inconclusive
 * (NOT broken) to avoid false positives. Results go to the LinkCheck model (kept
 * separate from PriceOffer so price-freshness is untouched).
 */
async function checkUrl(url: string): Promise<{ ok: boolean; status: number }> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: { "User-Agent": UA, Accept: "text/html,*/*" },
      signal: ctrl.signal,
      cache: "no-store",
    });
    const s = res.status;
    if (s === 404 || s === 410 || s >= 500) return { ok: false, status: s };
    return { ok: true, status: s };
  } catch {
    return { ok: false, status: 0 }; // network / DNS / timeout
  } finally {
    clearTimeout(t);
  }
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth =
    req.nextUrl.searchParams.get("key") ?? req.headers.get("authorization")?.replace("Bearer ", "");
  if (!secret || auth !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const offers = await prisma.priceOffer.findMany({
    where: { product: { deletedAt: null } },
    select: { id: true, affiliateUrl: true, marketplace: true, product: { select: { slug: true, name: true } } },
    take: 400,
  });

  let checked = 0;
  let broken = 0;
  const BATCH = 5;
  for (let i = 0; i < offers.length; i += BATCH) {
    const slice = offers.slice(i, i + BATCH);
    const results = await Promise.all(slice.map((o) => checkUrl(o.affiliateUrl)));
    await Promise.all(
      slice.map((o, j) => {
        const r = results[j];
        if (!r.ok) broken += 1;
        return prisma.linkCheck.upsert({
          where: { offerId: o.id },
          create: {
            offerId: o.id,
            productSlug: o.product.slug,
            productName: o.product.name,
            marketplace: o.marketplace,
            url: o.affiliateUrl,
            ok: r.ok,
            status: r.status,
          },
          update: {
            ok: r.ok,
            status: r.status,
            checkedAt: new Date(),
            url: o.affiliateUrl,
            productName: o.product.name,
            marketplace: o.marketplace,
          },
        });
      }),
    );
    checked += slice.length;
  }

  return NextResponse.json({
    checked,
    broken,
    note: "Konservatif: hanya 404/410/5xx/jaringan yang ditandai. 403/429 (blokir bot) diabaikan.",
  });
}
