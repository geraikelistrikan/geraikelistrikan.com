import { randomUUID } from "node:crypto";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { R2Bucket } from "@cloudflare/workers-types";

/* Save uploaded product photos.
   - On Cloudflare (USE_D1 set): stored in the R2 bucket (binding `R2`) and served
     via /api/uploads/<name>.
   - Locally: written to /public/uploads and served statically.
   Photos are compressed + resized to WebP CLIENT-SIDE before upload (see
   components/admin/photo-input.tsx). Validates MIME type and size; filenames are
   randomized. */

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

function r2Bucket(): R2Bucket | null {
  if (!process.env.USE_D1) return null;
  try {
    const env = getCloudflareContext().env as unknown as { R2?: R2Bucket };
    return env?.R2 ?? null;
  } catch {
    return null;
  }
}

export async function saveUploadedImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  const bucket = r2Bucket();

  for (const file of files) {
    if (!(file instanceof File) || file.size === 0 || file.size > MAX_BYTES) continue;
    const ext = EXT[file.type];
    if (!ext) continue; // only allow known image types
    const name = `${randomUUID()}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    if (bucket) {
      try {
        await bucket.put(`uploads/${name}`, bytes, {
          httpMetadata: { contentType: file.type },
        });
        urls.push(`/api/uploads/${name}`);
      } catch {
        // R2 write failed — skip
      }
    } else {
      try {
        const dir = path.join(process.cwd(), "public", "uploads");
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, name), Buffer.from(bytes));
        urls.push(`/uploads/${name}`);
      } catch {
        // read-only filesystem — admin can use external image URLs instead
      }
    }
  }
  return urls;
}
