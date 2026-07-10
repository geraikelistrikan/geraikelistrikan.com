import { NextResponse, type NextRequest } from "next/server";
import { seedDatabase } from "@/lib/seed";

export const runtime = "nodejs";

/**
 * One-time / re-runnable seed from the bundled mock data.
 * POST /api/admin/seed?key=<ADMIN_PASSWORD>  (defaults to "seed" if unset).
 */
export async function POST(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key");
  // Require SEED_KEY in production; allow the dev default "seed" otherwise.
  const expected = process.env.SEED_KEY ?? (process.env.NODE_ENV === "production" ? null : "seed");
  if (!expected || key !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await seedDatabase();
  return NextResponse.json({ ok: true, ...result });
}
