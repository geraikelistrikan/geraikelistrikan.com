import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isValidEmail } from "@/lib/mailer";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { verifyCaptcha } from "@/lib/captcha";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!(await checkRateLimit(`pa:${clientIp(req)}`, 8, 60 * 60 * 1000)).ok) {
    return NextResponse.json({ ok: false, error: "Terlalu banyak percobaan." }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  if (typeof body?.website === "string" && body.website) return NextResponse.json({ ok: true });
  if (!(await verifyCaptcha(body?.token, clientIp(req)))) {
    return NextResponse.json({ ok: false, error: "Verifikasi gagal." }, { status: 400 });
  }

  const email = String(body?.email ?? "").trim().toLowerCase();
  const slug = String(body?.slug ?? "");
  if (!isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "Email tidak valid." }, { status: 400 });
  }

  const product = await prisma.product.findFirst({
    where: { slug, deletedAt: null },
    include: { offers: true },
  });
  if (!product) return NextResponse.json({ ok: false, error: "Produk tidak ditemukan." }, { status: 404 });

  const prices = product.offers.filter((o) => o.inStock).map((o) => o.price);
  const low = prices.length ? Math.min(...prices) : 0;
  if (low > 0) {
    await prisma.priceAlert.create({ data: { email, productId: product.id, lastPrice: low } });
  }
  return NextResponse.json({ ok: true });
}
