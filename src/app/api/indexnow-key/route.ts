import { NextResponse } from "next/server";

export const runtime = "nodejs";

/** Serves the IndexNow key (referenced as keyLocation in pings). 404 if unset. */
export async function GET() {
  const key = process.env.INDEXNOW_KEY;
  if (!key) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(key, { headers: { "Content-Type": "text/plain" } });
}
