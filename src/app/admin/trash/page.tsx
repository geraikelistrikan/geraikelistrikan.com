import { redirect } from "next/navigation";
import { Trash2, RotateCcw, Trash } from "lucide-react";
import { prisma } from "@/lib/db";
import { currentStaff, currentAdmin } from "@/lib/admin-guard";
import { restoreProduct, purgeProduct } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { formatDateID } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Trash", robots: { index: false } };

export default async function TrashPage() {
  const staff = await currentStaff();
  if (!staff) redirect("/admin");
  const admin = await currentAdmin();

  const trashed = await prisma.product.findMany({
    where: { deletedAt: { not: null } },
    orderBy: { deletedAt: "desc" },
  });

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Trash (Produk Dihapus)</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Produk yang dihapus dipindah ke sini (tidak tampil di situs). Bisa dipulihkan kapan saja.
        Hapus permanen hanya oleh admin.
      </p>

      {trashed.length === 0 ? (
        <div className="mt-6 grid place-items-center rounded-2xl border border-dashed border-border py-14 text-center">
          <Trash2 className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-medium">Trash kosong</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/50 text-left">
                <th className="p-3 font-semibold">Produk</th>
                <th className="p-3 font-semibold">Dihapus</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {trashed.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="p-3">
                    <p className="font-medium">{p.name}</p>
                    <span className="text-xs text-muted-foreground">{p.brand}</span>
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {p.deletedAt ? formatDateID(p.deletedAt.toISOString()) : "—"}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-2">
                      <form action={restoreProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-secondary">
                          <RotateCcw className="h-3.5 w-3.5" /> Pulihkan
                        </button>
                      </form>
                      {admin && (
                        <form action={purgeProduct}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/10">
                            <Trash className="h-3.5 w-3.5" /> Hapus permanen
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
