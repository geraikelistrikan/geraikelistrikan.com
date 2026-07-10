import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/mailer";
import { formatRupiah } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Checks pending price alerts and emails subscribers when a product's lowest
 * in-stock price drops below the recorded price. Protect with CRON_SECRET
 * (Vercel Cron sends it as a Bearer token). Disabled if CRON_SECRET is unset.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth =
    req.nextUrl.searchParams.get("key") ??
    req.headers.get("authorization")?.replace("Bearer ", "");
  if (!secret || auth !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const alerts = await prisma.priceAlert.findMany({
    where: { notified: false },
    include: { product: { include: { offers: true } } },
  });

  let sent = 0;
  for (const a of alerts) {
    const prices = a.product.offers.filter((o) => o.inStock).map((o) => o.price);
    const low = prices.length ? Math.min(...prices) : 0;
    if (low > 0 && low < a.lastPrice) {
      const url = `${siteConfig.url}/produk/${a.product.slug}`;
      const ok = await sendEmail(
        a.email,
        `Harga turun: ${a.product.name}`,
        `<p>Kabar baik! Harga <strong>${a.product.name}</strong> turun menjadi <strong>${formatRupiah(low)}</strong> (sebelumnya ${formatRupiah(a.lastPrice)}).</p><p><a href="${url}">Lihat & bandingkan harga →</a></p>`,
      );
      await prisma.priceAlert.update({ where: { id: a.id }, data: { notified: true } });
      if (ok) sent += 1;
    }
  }

  return NextResponse.json({ checked: alerts.length, sent });
}
