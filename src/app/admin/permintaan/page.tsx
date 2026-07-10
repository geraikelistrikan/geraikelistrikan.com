import { redirect } from "next/navigation";
import { Trash2, PackageSearch } from "lucide-react";
import { prisma } from "@/lib/db";
import { currentStaff } from "@/lib/admin-guard";
import { updateRequestStatus, deleteRequest } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { Badge } from "@/components/ui/badge";
import { formatDateID } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Permintaan Produk", robots: { index: false } };

const inputCls =
  "h-9 rounded-lg border border-border bg-background px-2.5 text-sm outline-none focus:border-primary";

const STATUS: Record<string, string> = { new: "Baru", reviewed: "Ditinjau", done: "Selesai" };

export default async function RequestsPage() {
  const staff = await currentStaff();
  if (!staff) redirect("/admin");

  const requests = await prisma.productRequest.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const newCount = requests.filter((r) => r.status === "new").length;

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Permintaan Produk</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Produk yang dicari pengunjung tapi belum ada di katalog — sinyal permintaan pasar &amp;
        ide konten. {newCount > 0 && <strong>{newCount} permintaan baru.</strong>}
      </p>

      {requests.length === 0 ? (
        <div className="mt-6 grid place-items-center rounded-2xl border border-dashed border-border py-14 text-center">
          <PackageSearch className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-medium">Belum ada permintaan</p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Permintaan dari halaman <code>/request-produk</code> akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {r.productName}
                    {r.brand && <span className="text-muted-foreground"> · {r.brand}</span>}
                  </p>
                  {r.note && <p className="mt-0.5 text-sm text-muted-foreground">{r.note}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {r.contact ? `Kontak: ${r.contact} · ` : ""}
                    {formatDateID(r.createdAt.toISOString())}
                  </p>
                </div>
                <Badge variant={r.status === "done" ? "primary" : "muted"}>
                  {STATUS[r.status] ?? r.status}
                </Badge>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <form action={updateRequestStatus} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={r.id} />
                  <select name="status" defaultValue={r.status} className={inputCls}>
                    {Object.entries(STATUS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                  <button className="h-9 rounded-lg border border-border px-3 text-sm hover:bg-secondary">
                    Perbarui
                  </button>
                </form>
                <form action={deleteRequest}>
                  <input type="hidden" name="id" value={r.id} />
                  <button
                    className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
