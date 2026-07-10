import { redirect } from "next/navigation";
import { TrendingUp, AlertTriangle, Check } from "lucide-react";
import { prisma } from "@/lib/db";
import { currentStaff } from "@/lib/admin-guard";
import { bulkUpdatePrices, touchProductPrices } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/utils";
import { isStale, daysSince, STALE_DAYS } from "@/lib/price-source";

export const dynamic = "force-dynamic";
export const metadata = { title: "Harga & Kesegaran", robots: { index: false } };

export default async function PricesPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string; confirmed?: string }>;
}) {
  const staff = await currentStaff();
  if (!staff) redirect("/admin");
  const { updated, confirmed } = await searchParams;

  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    include: { offers: true },
    orderBy: { name: "asc" },
  });

  const brokenLinks = await prisma.linkCheck.findMany({
    where: { ok: false },
    orderBy: { checkedAt: "desc" },
    take: 100,
  });

  // Per product: oldest offer timestamp → sort most-stale first.
  const rows = products
    .filter((p) => p.offers.length > 0)
    .map((p) => {
      const oldest = p.offers.reduce(
        (min, o) => (o.updatedAt < min ? o.updatedAt : min),
        p.offers[0].updatedAt,
      );
      return { p, oldest, stale: isStale(oldest) };
    })
    .sort((a, b) => a.oldest.getTime() - b.oldest.getTime());

  const staleCount = rows.filter((r) => r.stale).length;

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Harga &amp; Kesegaran</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Pantau harga yang sudah lama tak diperbarui (&gt; {STALE_DAYS} hari) lalu perbarui massal.
        Catatan: penarikan harga otomatis dari marketplace tidak tersedia (melanggar ToS) — alur ini
        semi-otomatis. Lihat <code>src/lib/price-source.ts</code>.
      </p>

      {(updated || confirmed) && (
        <p className="mt-4 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">
          {updated ? `${updated} penawaran diperbarui.` : "Harga dikonfirmasi terbaru."}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <Stat icon={<TrendingUp className="h-5 w-5" />} label="Total produk berharga" value={rows.length} />
        <Stat
          icon={<AlertTriangle className="h-5 w-5" />}
          label={`Perlu update (>${STALE_DAYS} hari)`}
          value={staleCount}
          warn={staleCount > 0}
        />
      </div>

      {/* Broken affiliate links */}
      {brokenLinks.length > 0 && (
        <section className="mt-6 rounded-2xl border border-destructive/40 bg-destructive/5 p-5">
          <h2 className="flex items-center gap-2 font-bold text-destructive">
            <AlertTriangle className="h-5 w-5" /> {brokenLinks.length} link afiliasi bermasalah
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Terdeteksi gagal (404/410/5xx/jaringan) oleh pengecek mingguan. Marketplace kadang
            memblokir bot, jadi tetap verifikasi manual sebelum mengganti link.
          </p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {brokenLinks.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-x-2">
                <span className="font-medium">{l.productName}</span>
                <span className="text-xs uppercase text-muted-foreground">{l.marketplace}</span>
                <span className="rounded bg-destructive/10 px-1.5 text-xs text-destructive">
                  {l.status === 0 ? "tidak terjangkau" : `HTTP ${l.status}`}
                </span>
                <a
                  href={`/admin?q=${encodeURIComponent(l.productName)}`}
                  className="text-xs text-primary hover:underline"
                >
                  perbaiki
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Bulk update */}
      <section className="mt-8 rounded-2xl border border-border p-5">
        <h2 className="font-bold">Update Harga Massal</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Satu baris per penawaran, format: <code>slug | marketplace | harga</code>. Marketplace:
          shopee / tokopedia / tiktok / bukalapak.
        </p>
        <form action={bulkUpdatePrices} className="mt-3">
          <textarea
            name="rows"
            rows={5}
            placeholder={"mcb-schneider-domae-10a | shopee | 39000\nkabel-nym-3x2-5mm-supreme-50m | tokopedia | 695000"}
            className="w-full rounded-lg border border-border bg-background p-3 font-mono text-xs outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="mt-3 h-10 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:opacity-90"
          >
            Perbarui Harga
          </button>
        </form>
      </section>

      {/* Freshness list (most stale first) */}
      <h2 className="mt-8 text-lg font-bold">Daftar Kesegaran Harga</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50 text-left">
              <th className="p-3 font-semibold">Produk</th>
              <th className="p-3 font-semibold">Penawaran (harga · usia)</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, stale }) => (
              <tr key={p.id} className="border-b border-border align-top last:border-0">
                <td className="p-3">
                  <p className="font-medium">{p.name}</p>
                  <code className="text-xs text-muted-foreground">{p.slug}</code>
                </td>
                <td className="p-3">
                  <ul className="space-y-0.5">
                    {p.offers.map((o) => (
                      <li key={o.id} className="text-xs">
                        <span className="font-medium capitalize">{o.marketplace}</span>{" "}
                        {formatRupiah(o.price)}{" "}
                        <span className={isStale(o.updatedAt) ? "text-destructive" : "text-muted-foreground"}>
                          · {daysSince(o.updatedAt)} hari lalu
                        </span>
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="p-3">
                  {stale ? (
                    <Badge variant="muted">Perlu update</Badge>
                  ) : (
                    <Badge variant="primary">Segar</Badge>
                  )}
                </td>
                <td className="p-3 text-right">
                  <form action={touchProductPrices}>
                    <input type="hidden" name="id" value={p.id} />
                    <button
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-secondary"
                      title="Tandai harga masih valid (perbarui kesegaran)"
                    >
                      <Check className="h-3.5 w-3.5" /> Konfirmasi
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  warn,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  warn?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
        warn ? "border-destructive/40 bg-destructive/5" : "border-border"
      }`}
    >
      <span className={warn ? "text-destructive" : "text-primary"}>{icon}</span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-extrabold">{value}</p>
      </div>
    </div>
  );
}
