import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/mailer";
import { siteConfig } from "@/config/site";
import { STALE_DAYS } from "@/lib/price-source";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Flags prices not updated in > STALE_DAYS and emails an admin summary so they
 * can refresh them at /admin/harga. Protect with CRON_SECRET (Vercel Cron Bearer
 * token). Disabled if CRON_SECRET is unset. This does NOT scrape marketplaces —
 * see src/lib/price-source.ts.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth =
    req.nextUrl.searchParams.get("key") ?? req.headers.get("authorization")?.replace("Bearer ", "");
  if (!secret || auth !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cutoff = new Date(Date.now() - STALE_DAYS * 24 * 60 * 60 * 1000);
  const total = await prisma.priceOffer.count();
  const staleOffers = await prisma.priceOffer.findMany({
    where: { updatedAt: { lt: cutoff } },
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { updatedAt: "asc" },
    take: 50,
  });

  if (staleOffers.length > 0) {
    const adminTo = process.env.ADMIN_EMAIL || siteConfig.contactEmail;
    const list = staleOffers
      .map((o) => `<li>${o.product.name} — ${o.marketplace}</li>`)
      .join("");
    await sendEmail(
      adminTo,
      `[Gerai Kelistrikan] ${staleOffers.length} harga perlu diperbarui`,
      `<p>${staleOffers.length} penawaran belum diperbarui &gt; ${STALE_DAYS} hari:</p><ul>${list}</ul><p><a href="${siteConfig.url}/admin/harga">Perbarui di panel admin →</a></p>`,
    );
  }

  return NextResponse.json({ total, stale: staleOffers.length, staleDays: STALE_DAYS });
}
