import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { verifyCaptcha } from "@/lib/captcha";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!(await checkRateLimit(`req:${clientIp(req)}`, 5, 60 * 60 * 1000)).ok) {
    return NextResponse.json({ ok: false, error: "Terlalu banyak permintaan." }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  if (typeof body?.website === "string" && body.website) return NextResponse.json({ ok: true }); // honeypot
  if (!(await verifyCaptcha(body?.token, clientIp(req)))) {
    return NextResponse.json({ ok: false, error: "Verifikasi gagal." }, { status: 400 });
  }

  const productName = String(body?.productName ?? "").trim().slice(0, 120);
  const brand = String(body?.brand ?? "").trim().slice(0, 80);
  const note = String(body?.note ?? "").trim().slice(0, 600);
  const contact = String(body?.contact ?? "").trim().slice(0, 120);
  if (!productName) {
    return NextResponse.json({ ok: false, error: "Nama produk wajib diisi." }, { status: 400 });
  }

  await prisma.productRequest.create({
    data: { productName, brand: brand || null, note: note || null, contact: contact || null },
  });
  return NextResponse.json({ ok: true });
}
