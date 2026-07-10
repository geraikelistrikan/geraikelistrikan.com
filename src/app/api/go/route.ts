import { NextResponse, type NextRequest } from "next/server";
import { isAllowedRedirect } from "@/lib/affiliate";
import { prisma } from "@/lib/db";
import { clientIp } from "@/lib/rate-limit";

/**
 * First-party affiliate click tracker + redirector.
 * GET /api/go?m=<marketplace>&pid=<productId>&u=<destination>
 *
 * Security: the destination is validated against an allowlist of marketplace
 * hosts to prevent the endpoint from being abused as an open redirect.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const dest = searchParams.get("u");
  const marketplace = searchParams.get("m") ?? "unknown";
  const pid = searchParams.get("pid") ?? "";

  if (!dest || !isAllowedRedirect(dest)) {
    return NextResponse.redirect(new URL("/produk", req.url), 302);
  }

  // Best-effort click logging for admin analytics (never blocks the redirect).
  try {
    await prisma.affiliateClick.create({
      data: {
        marketplace,
        productId: pid && pid !== "store" ? pid : null,
        ip: clientIp(req),
        referer: req.headers.get("referer"),
        userAgent: req.headers.get("user-agent"),
      },
    });
  } catch {
    // ignore logging failures (e.g. unknown product id)
  }

  return NextResponse.redirect(dest, 302);
}
