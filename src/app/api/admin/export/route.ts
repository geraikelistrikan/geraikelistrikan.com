import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { currentStaff } from "@/lib/admin-guard";

export const runtime = "nodejs";

function serialize(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = serialize(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
}

// Per-table fetchers returning flat scalar rows (suitable for CSV/Excel).
const tables: Record<string, () => Promise<Record<string, unknown>[]>> = {
  products: () =>
    prisma.product.findMany({
      select: {
        id: true, slug: true, name: true, brand: true, categoryId: true, rating: true,
        reviewCount: true, featured: true, trending: true, saleMode: true, directPrice: true,
        stock: true, sku: true, createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    }),
  categories: () => prisma.category.findMany(),
  articles: () =>
    prisma.article.findMany({
      select: { id: true, slug: true, title: true, category: true, author: true, published: true, publishedAt: true },
    }),
  reviews: () => prisma.review.findMany(),
  requests: () => prisma.productRequest.findMany({ orderBy: { createdAt: "desc" } }),
  subscribers: () => prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } }),
  clicks: () => prisma.affiliateClick.findMany({ orderBy: { createdAt: "desc" }, take: 5000 }),
  alerts: () => prisma.priceAlert.findMany(),
  offers: () => prisma.priceOffer.findMany(),
  orders: () =>
    prisma.order.findMany({
      select: {
        id: true, number: true, status: true, customerName: true, email: true, phone: true,
        subtotal: true, shippingCost: true, total: true, trackingNumber: true, createdAt: true,
      },
    }),
};

export async function GET(req: NextRequest) {
  const staff = await currentStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const type = req.nextUrl.searchParams.get("type") ?? "products";
  const format = req.nextUrl.searchParams.get("format") ?? "csv";
  const stamp = new Date().toISOString().slice(0, 10);

  // Full JSON backup of every table.
  if (type === "all" || format === "json") {
    const entries = await Promise.all(
      Object.entries(tables).map(async ([name, fn]) => [name, await fn()] as const),
    );
    const backup = Object.fromEntries(entries);
    return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), ...backup }, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="gerai-backup-${stamp}.json"`,
      },
    });
  }

  const fetcher = tables[type];
  if (!fetcher) return NextResponse.json({ error: "Unknown table" }, { status: 400 });
  const csv = toCsv(await fetcher());
  return new NextResponse("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="gerai-${type}-${stamp}.csv"`,
    },
  });
}
