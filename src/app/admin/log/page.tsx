import { prisma } from "@/lib/db";
import { AdminHeader } from "@/components/admin/admin-header";

export const dynamic = "force-dynamic";
export const metadata = { title: "Log Aktivitas", robots: { index: false } };

export default async function LogPage() {
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Log Aktivitas</h1>

      {logs.length === 0 ? (
        <p className="mt-5 text-muted-foreground">Belum ada aktivitas tercatat.</p>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/50 text-left">
                <th className="p-3 font-semibold">Waktu</th>
                <th className="p-3 font-semibold">Aktor</th>
                <th className="p-3 font-semibold">Aksi</th>
                <th className="p-3 font-semibold">Detail</th>
                <th className="p-3 font-semibold">IP / Lokasi</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-b border-border last:border-0">
                  <td className="whitespace-nowrap p-3 text-muted-foreground">
                    {l.createdAt.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3">{l.actor ?? "—"}</td>
                  <td className="p-3 font-medium">{l.action}</td>
                  <td className="p-3 text-muted-foreground">{l.detail ?? "—"}</td>
                  <td className="p-3 text-xs text-muted-foreground" title={l.userAgent ?? ""}>
                    {l.ip ?? "—"}
                    {l.country ? ` · ${l.country}` : ""}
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
