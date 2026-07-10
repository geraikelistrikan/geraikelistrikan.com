import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  FileText,
  Mail,
  MousePointerClick,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Tag,
  Trash2,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { deleteProduct, reseedAction } from "@/lib/admin-actions";
import { formatRupiah } from "@/lib/utils";
import { isStale, STALE_DAYS } from "@/lib/price-source";
import { marketplaces } from "@/config/site";
import { AdminHeader } from "@/components/admin/admin-header";
import { Badge } from "@/components/ui/badge";
import type { MarketplaceId } from "@/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard Admin", robots: { index: false } };

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const query = ((await searchParams).q ?? "").trim();
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const last7 = new Date(now.getTime() - 7 * 864e5);
  const last30 = new Date(now.getTime() - 30 * 864e5);
  const [
    productCount,
    categoryCount,
    articleCount,
    clickCount,
    clicksByMp,
    topClicks,
    subscriberCount,
    alertCount,
    products,
    clicksToday,
    clicks7d,
    clicks30d,
  ] = await Promise.all([
      prisma.product.count({ where: { deletedAt: null } }),
      prisma.category.count(),
      prisma.article.count(),
      prisma.affiliateClick.count(),
      prisma.affiliateClick.groupBy({ by: ["marketplace"], _count: { _all: true } }),
      prisma.affiliateClick.groupBy({
        by: ["productId"],
        _count: { _all: true },
        where: { productId: { not: null } },
        orderBy: { _count: { productId: "desc" } },
        take: 5,
      }),
      prisma.newsletterSubscriber.count(),
      prisma.priceAlert.count(),
      prisma.product.findMany({
        where: { deletedAt: null },
        include: { offers: true, category: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.affiliateClick.count({ where: { createdAt: { gte: startToday } } }),
      prisma.affiliateClick.count({ where: { createdAt: { gte: last7 } } }),
      prisma.affiliateClick.count({ where: { createdAt: { gte: last30 } } }),
    ]);
  const nameById = new Map(products.map((p) => [p.id, p.name]));
  const staleOffers = products.reduce(
    (n, p) => n + p.offers.filter((o) => isStale(o.updatedAt)).length,
    0,
  );

  // Health check — DB is proven live (queries above ran); the rest are config flags.
  const health: { label: string; ok: boolean; required?: boolean }[] = [
    { label: "Database", ok: true, required: true },
    { label: "Auth Secret", ok: Boolean(process.env.AUTH_SECRET), required: true },
    { label: "Seed Key", ok: Boolean(process.env.SEED_KEY), required: true },
    { label: "AI (Anthropic)", ok: Boolean(process.env.ANTHROPIC_API_KEY) },
    { label: "Email (Resend)", ok: Boolean(process.env.RESEND_API_KEY) },
    { label: "Cron", ok: Boolean(process.env.CRON_SECRET) },
    {
      label: "Redis",
      ok: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
    },
    { label: "GA4", ok: Boolean(process.env.NEXT_PUBLIC_GA_ID) },
    { label: "Sentry", ok: Boolean(process.env.SENTRY_DSN) },
    {
      label: "Turnstile",
      ok: Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY),
    },
  ];

  const shown = query
    ? products.filter((p) => `${p.name} ${p.brand}`.toLowerCase().includes(query.toLowerCase()))
    : products;

  const stats = [
    { icon: Package, label: "Produk", value: productCount },
    { icon: Tag, label: "Kategori", value: categoryCount },
    { icon: FileText, label: "Artikel", value: articleCount },
    { icon: MousePointerClick, label: "Klik Afiliasi", value: clickCount },
    { icon: Mail, label: "Langganan", value: subscriberCount },
    { icon: Bell, label: "Alert Harga", value: alertCount },
  ];

  return (
    <div>
      <AdminHeader />

      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">Dashboard</h1>
        <div className="flex gap-2">
          <form action={reseedAction}>
            <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary">
              <RefreshCw className="h-4 w-4" /> Re-seed data
            </button>
          </form>
          <Link
            href="/admin/produk/impor"
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary"
          >
            Impor CSV
          </Link>
          <Link
            href="/admin/produk/baru"
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Tambah Produk
          </Link>
        </div>
      </div>

      {staleOffers > 0 && (
        <Link
          href="/admin/harga"
          className="mt-5 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-700 hover:bg-amber-500/15 dark:text-amber-400"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {staleOffers} harga belum diperbarui &gt; {STALE_DAYS} hari — perbarui di Harga &amp;
          Kesegaran →
        </Link>
      )}

      {/* Stats */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <s.icon className="h-4 w-4" />
              <span className="text-sm">{s.label}</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold">{s.value.toLocaleString("id-ID")}</p>
          </div>
        ))}
      </div>

      {/* Affiliate clicks by time window */}
      <div className="mt-3 grid grid-cols-3 gap-3">
        {[
          { label: "Klik hari ini", value: clicksToday },
          { label: "Klik 7 hari", value: clicks7d },
          { label: "Klik 30 hari", value: clicks30d },
        ].map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground sm:text-sm">{c.label}</p>
            <p className="mt-1 text-2xl font-extrabold">{c.value.toLocaleString("id-ID")}</p>
          </div>
        ))}
      </div>

      {/* Health / status */}
      <div className="mt-6">
        <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Status Sistem</h2>
        <div className="flex flex-wrap gap-2">
          {health.map((h) => (
            <span
              key={h.label}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${
                h.ok
                  ? "border-success/30 bg-success/5"
                  : h.required
                    ? "border-destructive/40 bg-destructive/5 text-destructive"
                    : "border-border text-muted-foreground"
              }`}
            >
              <span className={h.ok ? "text-success" : h.required ? "text-destructive" : "text-muted-foreground"}>
                {h.ok ? "🟢" : h.required ? "🔴" : "⚪"}
              </span>
              {h.label}
              {!h.ok && !h.required && <span className="opacity-70">(nonaktif)</span>}
              {!h.ok && h.required && <span>(WAJIB)</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Clicks by marketplace */}
      {clicksByMp.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {clicksByMp.map((c) => (
            <span
              key={c.marketplace}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm"
            >
              <span className={marketplaces[c.marketplace as MarketplaceId]?.textClass ?? ""}>
                {marketplaces[c.marketplace as MarketplaceId]?.name ?? c.marketplace}
              </span>
              : <strong>{c._count._all}</strong> klik
            </span>
          ))}
        </div>
      )}

      {/* Top clicked products */}
      {topClicks.length > 0 && (
        <div className="mt-4">
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">
            Produk paling banyak diklik
          </h2>
          <div className="flex flex-wrap gap-2">
            {topClicks.map((t) => (
              <span
                key={t.productId}
                className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm"
              >
                {nameById.get(t.productId ?? "") ?? t.productId}:{" "}
                <strong>{t._count._all}</strong> klik
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Product table */}
      <form method="get" className="mt-8 flex items-center gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Cari produk (nama / merk)…"
          className="h-10 w-full max-w-sm rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
        />
        <button className="h-10 rounded-lg border border-border px-4 text-sm hover:bg-secondary">
          Cari
        </button>
        {query && (
          <a href="/admin" className="text-sm text-muted-foreground hover:underline">
            Reset
          </a>
        )}
      </form>
      {query && (
        <p className="mt-2 text-sm text-muted-foreground">
          {shown.length} hasil untuk “{query}”.
        </p>
      )}
      <div className="mt-3 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50 text-left">
              <th className="p-3 font-semibold">Produk</th>
              <th className="p-3 font-semibold">Kategori</th>
              <th className="p-3 font-semibold">Harga terendah</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Marketplace</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => {
              const low = p.offers.length ? Math.min(...p.offers.map((o) => o.price)) : 0;
              return (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="p-3">
                    <Link href={`/produk/${p.slug}`} className="font-medium hover:text-primary">
                      {p.name}
                    </Link>
                    <span className="block text-xs text-muted-foreground">{p.brand}</span>
                  </td>
                  <td className="p-3 text-muted-foreground">{p.category.name}</td>
                  <td className="p-3 font-semibold">{low ? formatRupiah(low) : "—"}</td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      {p.featured && <Badge variant="primary">Pilihan</Badge>}
                      {p.trending && <Badge variant="accent">Trending</Badge>}
                    </div>
                  </td>
                  <td className="p-3 text-muted-foreground">{p.offers.length}</td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/produk/${p.id}`}
                        className="grid h-8 w-8 place-items-center rounded-lg hover:bg-secondary"
                        aria-label="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <form action={deleteProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <button
                          className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          aria-label="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
