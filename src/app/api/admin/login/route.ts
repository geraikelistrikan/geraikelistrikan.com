import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { SESSION_COOKIE, SESSION_TTL_SEC, createSession } from "@/lib/auth";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const rl = await checkRateLimit(`login:${ip}`, 5, 5 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.redirect(new URL("/masuk?error=rate", req.url), 303);
  }

  const form = await req.formData();
  const username = String(form.get("username") ?? "").trim();
  const password = String(form.get("password") ?? "");

  const user = await prisma.user.findFirst({
    where: { OR: [{ username }, { email: username }] },
  });

  const validPassword =
    user && user.passwordHash && user.role === "admin"
      ? await verifyPassword(password, user.passwordHash)
      : false;
  if (!validPassword || !user) {
    return NextResponse.redirect(new URL("/masuk?error=1", req.url), 303);
  }

  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set(SESSION_COOKIE, await createSession(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SEC,
  });
  return res;
}
