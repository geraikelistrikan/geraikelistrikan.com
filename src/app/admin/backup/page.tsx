import { redirect } from "next/navigation";
import { Download, Database, FileSpreadsheet } from "lucide-react";
import { currentStaff } from "@/lib/admin-guard";
import { AdminHeader } from "@/components/admin/admin-header";

export const dynamic = "force-dynamic";
export const metadata = { title: "Backup & Export", robots: { index: false } };

const CSV_TABLES: { type: string; label: string }[] = [
  { type: "products", label: "Produk" },
  { type: "categories", label: "Kategori" },
  { type: "articles", label: "Artikel" },
  { type: "offers", label: "Harga/Penawaran" },
  { type: "reviews", label: "Ulasan" },
  { type: "requests", label: "Permintaan Produk" },
  { type: "subscribers", label: "Subscriber" },
  { type: "clicks", label: "Klik Afiliasi" },
  { type: "alerts", label: "Alert Harga" },
  { type: "orders", label: "Pesanan" },
];

export default async function BackupPage() {
  const staff = await currentStaff();
  if (!staff) redirect("/admin");

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Backup &amp; Export</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Unduh cadangan data dari panel ini. Untuk pemulihan penuh (disaster recovery), tetap
        andalkan backup/PITR penyedia DB (lihat <code>docs/DATABASE.md</code>).
      </p>

      {/* Full backup */}
      <section className="mt-6 rounded-2xl border border-border p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary">
            <Database className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <h2 className="font-bold">Backup Penuh (JSON)</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Satu berkas berisi seluruh tabel — untuk arsip atau pindah server.
            </p>
            <a
              href="/api/admin/export?type=all&format=json"
              className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <Download className="h-4 w-4" /> Download Backup JSON
            </a>
          </div>
        </div>
      </section>

      {/* Per-table CSV */}
      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-2 font-bold">
          <FileSpreadsheet className="h-5 w-5" /> Export CSV per Tabel
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {CSV_TABLES.map((t) => (
            <a
              key={t.type}
              href={`/api/admin/export?type=${t.type}&format=csv`}
              className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-secondary"
            >
              {t.label}
              <Download className="h-4 w-4 text-muted-foreground" />
            </a>
          ))}
        </div>
      </section>

      <p className="mt-6 text-xs text-muted-foreground">
        Tips: untuk mencegah kehilangan data karena salah hapus, aktifkan juga backup otomatis di
        penyedia DB dan gunakan fitur Trash (soft delete) saat tersedia.
      </p>
    </div>
  );
}
