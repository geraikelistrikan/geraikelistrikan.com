import { redirect } from "next/navigation";
import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { currentAdmin } from "@/lib/admin-guard";
import { createUser, deleteUser } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pengguna", robots: { index: false } };

const inputCls =
  "h-10 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary";

export default async function UsersPage() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin");

  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Pengguna Admin</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Admin: akses penuh. Editor: kelola produk & ulasan saja.
      </p>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[460px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50 text-left">
              <th className="p-3 font-semibold">Username</th>
              <th className="p-3 font-semibold">Email</th>
              <th className="p-3 font-semibold">Peran</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0">
                <td className="p-3 font-medium">{u.username ?? "—"}</td>
                <td className="p-3 text-muted-foreground">{u.email ?? "—"}</td>
                <td className="p-3">
                  <Badge variant={u.role === "admin" ? "primary" : "muted"}>{u.role}</Badge>
                </td>
                <td className="p-3 text-right">
                  {u.id !== admin.id && (
                    <form action={deleteUser}>
                      <input type="hidden" name="id" value={u.id} />
                      <button
                        className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 text-lg font-bold">Tambah / Perbarui Pengguna</h2>
      <form action={createUser} className="mt-4 grid max-w-2xl gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Username *</label>
          <input name="username" required className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input name="email" type="email" className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Password *</label>
          <input name="password" type="password" required className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Peran</label>
          <select name="role" defaultValue="editor" className={inputCls}>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="h-10 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:opacity-90"
          >
            Simpan Pengguna
          </button>
        </div>
      </form>
    </div>
  );
}
