import { redirect } from "next/navigation";
import { PackageOpen, Store } from "lucide-react";
import { currentAdmin } from "@/lib/admin-guard";
import { getOrders, isCommerceEnabled } from "@/lib/repo";
import { hasLiveGateway } from "@/lib/payment/provider";
import { setCommerceEnabled, updateOrderStatus } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pesanan & Mode Toko", robots: { index: false } };

const inputCls =
  "h-9 w-full rounded-lg border border-border bg-background px-2.5 text-sm outline-none focus:border-primary";

const STATUS_LABELS: Record<string, string> = {
  pending: "Menunggu bayar",
  paid: "Dibayar",
  processing: "Diproses",
  shipped: "Dikirim",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin");

  const { saved } = await searchParams;
  const [enabled, orders, liveGateway] = await Promise.all([
    isCommerceEnabled(),
    getOrders(),
    Promise.resolve(hasLiveGateway()),
  ]);

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Pesanan &amp; Mode Toko</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Fondasi penjualan langsung. Saat ini fokus situs tetap afiliasi — aktifkan Mode Toko hanya
        bila stok, gateway pembayaran, dan izin usaha sudah siap.
      </p>

      {saved && (
        <p className="mt-4 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">
          Tersimpan.
        </p>
      )}

      {/* Mode Toko toggle */}
      <section className="mt-6 rounded-2xl border border-border p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary">
            <Store className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-bold">Mode Toko (Jual Langsung)</h2>
              <Badge variant={enabled ? "primary" : "muted"}>
                {enabled ? "Aktif" : "Nonaktif"}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Bila aktif, produk bertanda “jual langsung” bisa dibeli via checkout internal. Bila
              nonaktif (default), seluruh tombol beli tetap mengarah ke marketplace afiliasi.
            </p>

            <form action={setCommerceEnabled} className="mt-4 flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="commerce_enabled"
                  defaultChecked={enabled}
                  className="h-4 w-4"
                />
                Aktifkan Mode Toko
              </label>
              <button
                type="submit"
                className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Simpan
              </button>
            </form>

            <div className="mt-4 grid gap-2 text-xs sm:grid-cols-3">
              <Prereq ok label="Skema database pesanan" />
              <Prereq ok={liveGateway} label="Gateway pembayaran (Midtrans/Xendit)" />
              <Prereq label="Stok barang & izin usaha (PT/NIB)" />
            </div>
            {!liveGateway && (
              <p className="mt-3 text-xs text-muted-foreground">
                Gateway belum dikonfigurasi — checkout akan memakai metode <b>transfer manual</b>{" "}
                (set <code>PAYMENT_PROVIDER</code> &amp; kunci API untuk gateway sungguhan). Lihat{" "}
                <code>docs/COMMERCE.md</code>.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Orders */}
      <h2 className="mt-8 text-lg font-bold">Daftar Pesanan</h2>
      {orders.length === 0 ? (
        <div className="mt-4 grid place-items-center rounded-2xl border border-dashed border-border py-14 text-center">
          <PackageOpen className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-medium">Belum ada pesanan</p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Pesanan dari checkout internal akan muncul di sini setelah Mode Toko aktif dan alur
            pembayaran dipasang.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold">{o.number}</span>
                  <span className="ml-2 text-sm text-muted-foreground">
                    {o.customerName} · {o.email}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={o.status === "completed" ? "primary" : "muted"}>
                    {STATUS_LABELS[o.status] ?? o.status}
                  </Badge>
                  <span className="font-bold">{formatRupiah(o.total)}</span>
                </div>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {o.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}
              </p>
              <form
                action={updateOrderStatus}
                className="mt-3 grid items-end gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]"
              >
                <input type="hidden" name="id" value={o.id} />
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Status</label>
                  <select name="status" defaultValue={o.status} className={inputCls}>
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Kurir</label>
                  <input
                    name="shippingCourier"
                    defaultValue={o.shippingCourier ?? ""}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">No. Resi</label>
                  <input
                    name="trackingNumber"
                    defaultValue={o.trackingNumber ?? ""}
                    className={inputCls}
                  />
                </div>
                <button className="h-9 rounded-lg border border-border px-4 text-sm font-medium hover:bg-secondary">
                  Perbarui
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Prereq({ ok, label }: { ok?: boolean; label: string }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 ${
        ok ? "border-primary/30 bg-primary/5" : "border-border"
      }`}
    >
      <span
        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full text-[10px] ${
          ok ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
        }`}
      >
        {ok ? "✓" : "•"}
      </span>
      <span className={ok ? "" : "text-muted-foreground"}>{label}</span>
    </div>
  );
}
