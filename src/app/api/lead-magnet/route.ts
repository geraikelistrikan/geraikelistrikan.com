import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isValidEmail } from "@/lib/mailer";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { verifyCaptcha } from "@/lib/captcha";

export const runtime = "nodejs";

const DOWNLOAD = "/downloads/panduan-instalasi-rumah-aman.pdf";

export async function POST(req: NextRequest) {
  if (!(await checkRateLimit(`lm:${clientIp(req)}`, 8, 60 * 60 * 1000)).ok) {
    return NextResponse.json({ ok: false, error: "Terlalu banyak percobaan." }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  if (typeof body?.website === "string" && body.website) {
    return NextResponse.json({ ok: true, download: DOWNLOAD }); // honeypot
  }
  if (!(await verifyCaptcha(body?.token, clientIp(req)))) {
    return NextResponse.json({ ok: false, error: "Verifikasi gagal." }, { status: 400 });
  }

  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "Email tidak valid." }, { status: 400 });
  }
  await prisma.newsletterSubscriber.upsert({
    where: { email },
    create: { email, source: "lead-magnet:panduan-instalasi" },
    update: {},
  });
  return NextResponse.json({ ok: true, download: DOWNLOAD });
}
