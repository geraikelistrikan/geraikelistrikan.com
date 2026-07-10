import { redirect } from "next/navigation";
import { Trash2, Star, MapPin, Phone } from "lucide-react";
import { prisma } from "@/lib/db";
import { currentStaff } from "@/lib/admin-guard";
import {
  setTechnicianStatus,
  toggleTechnicianFeatured,
  deleteTechnician,
} from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { Badge } from "@/components/ui/badge";
import { serviceLabel } from "@/config/services";

export const dynamic = "force-dynamic";
export const metadata = { title: "Teknisi", robots: { index: false } };

const STATUS: Record<string, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
};
const inputCls =
  "h-9 rounded-lg border border-border bg-background px-2.5 text-sm outline-none focus:border-primary";

export default async function TechniciansPage() {
  const staff = await currentStaff();
  if (!staff) redirect("/admin");

  const all = await prisma.technician.findMany({
    include: { services: true },
    orderBy: { createdAt: "desc" },
  });
  // Pending first.
  const techs = [...all].sort(
    (a, b) => (a.status === "pending" ? 0 : 1) - (b.status === "pending" ? 0 : 1),
  );
  const pending = all.filter((t) => t.status === "pending").length;

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Teknisi</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Kelola pendaftaran teknisi. Hanya yang <strong>Disetujui</strong> tampil di direktori publik
        (<code>/jasa</code>). {pending > 0 && <strong>{pending} menunggu persetujuan.</strong>}
      </p>

      {techs.length === 0 ? (
        <p className="mt-6 text-muted-foreground">Belum ada pendaftaran teknisi.</p>
      ) : (
        <div className="mt-6 space-y-3">
          {techs.map((t) => (
            <div key={t.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold">
                    {t.name}
                    {t.featured && <Star className="h-4 w-4 fill-amber-400 text-amber-400" />}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {t.city}
                      {t.province ? `, ${t.province}` : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {t.phone}
                    </span>
                    {t.experience != null && <span>{t.experience} th</span>}
                  </p>
                  {t.bio && <p className="mt-1 text-sm text-muted-foreground">{t.bio}</p>}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {t.services.map((s) => (
                      <Badge key={s.id} variant="muted">
                        {serviceLabel(s.service)}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Badge variant={t.status === "approved" ? "primary" : "muted"}>
                  {STATUS[t.status] ?? t.status}
                </Badge>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <form action={setTechnicianStatus} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={t.id} />
                  <select name="status" defaultValue={t.status} className={inputCls}>
                    {Object.entries(STATUS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                  <button className="h-9 rounded-lg border border-border px-3 text-sm hover:bg-secondary">
                    Simpan status
                  </button>
                </form>
                <form action={toggleTechnicianFeatured}>
                  <input type="hidden" name="id" value={t.id} />
                  <button className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm hover:bg-secondary">
                    <Star className={`h-3.5 w-3.5 ${t.featured ? "fill-amber-400 text-amber-400" : ""}`} />
                    {t.featured ? "Unggulan ✓" : "Jadikan unggulan"}
                  </button>
                </form>
                <form action={deleteTechnician}>
                  <input type="hidden" name="id" value={t.id} />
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
