"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";

/** Public: submit a product review (held for admin moderation). */
export async function submitReview(productSlug: string, fd: FormData) {
  // Honeypot — bots fill hidden fields.
  if (String(fd.get("website") ?? "").trim()) redirect(`/produk/${productSlug}#ulasan`);

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const rl = await checkRateLimit(`review:${ip}`, 3, 60 * 60 * 1000); // 3 per hour

  const name = String(fd.get("name") ?? "").trim().slice(0, 60);
  const comment = String(fd.get("comment") ?? "").trim().slice(0, 1000);
  const rating = Math.min(5, Math.max(1, parseInt(String(fd.get("rating") ?? "5"), 10) || 5));

  if (rl.ok && name && comment) {
    const product = await prisma.product.findFirst({
      where: { slug: productSlug, deletedAt: null },
      select: { id: true },
    });
    if (product) {
      await prisma.review.create({
        data: { productId: product.id, name, rating, comment, approved: false },
      });
    }
  }

  revalidatePath(`/produk/${productSlug}`);
  redirect(`/produk/${productSlug}#ulasan`);
}
