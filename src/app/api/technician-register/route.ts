import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { verifyCaptcha } from "@/lib/captcha";
import { serviceSlugs } from "@/config/services";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!(await checkRateLimit(`tech:${clientIp(req)}`, 4, 60 * 60 * 1000)).ok) {
    return NextResponse.json({ ok: false, error: "Terlalu banyak percobaan." }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  if (typeof body?.website === "string" && body.website) return NextResponse.json({ ok: true }); // honeypot
  if (!(await verifyCaptcha(body?.token, clientIp(req)))) {
    return NextResponse.json({ ok: false, error: "Verifikasi gagal." }, { status: 400 });
  }

  const name = String(body?.name ?? "").trim().slice(0, 80);
  const phone = String(body?.phone ?? "").trim().slice(0, 30);
  const city = String(body?.city ?? "").trim().slice(0, 60);
  const province = String(body?.province ?? "").trim().slice(0, 60);
  const email = String(body?.email ?? "").trim().slice(0, 120);
  const bio = String(body?.bio ?? "").trim().slice(0, 600);
  const expNum = parseInt(String(body?.experience ?? ""), 10);
  const experience = Number.isFinite(expNum) && expNum >= 0 && expNum <= 60 ? expNum : null;
  const services = (Array.isArray(body?.services) ? body.services : [])
    .filter((s: unknown): s is string => typeof s === "string" && serviceSlugs.includes(s))
    .slice(0, 10);

  if (!name || phone.replace(/[^0-9]/g, "").length < 8 || !city || services.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Lengkapi nama, no. WhatsApp, kota, dan minimal satu layanan." },
      { status: 400 },
    );
  }

  await prisma.technician.create({
    data: {
      name,
      phone,
      city,
      province: province || null,
      email: email || null,
      bio: bio || null,
      experience,
      // status defaults to "pending" → shown publicly only after admin approval.
      services: { create: services.map((service: string) => ({ service })) },
    },
  });
  return NextResponse.json({ ok: true });
}
