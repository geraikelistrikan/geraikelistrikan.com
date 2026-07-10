import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { R2Bucket } from "@cloudflare/workers-types";

export const runtime = "nodejs";

/** Serves uploaded product photos from the R2 bucket (Cloudflare only).
    Locally, /uploads/* is served statically from /public and this route is unused. */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  try {
    const env = getCloudflareContext().env as unknown as { R2?: R2Bucket };
    const obj = await env?.R2?.get(`uploads/${name}`);
    if (!obj) return new NextResponse("Not found", { status: 404 });
    return new NextResponse(obj.body as unknown as ReadableStream, {
      headers: {
        "Content-Type": obj.httpMetadata?.contentType ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": String(obj.size),
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
