import { getCategories } from "@/lib/repo";
import { importProductsCsv } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";

export const dynamic = "force-dynamic";
export const metadata = { title: "Impor Produk", robots: { index: false } };

export default async function ImportPage({
  searchParams,
}: {
  searchParams: Promise<{ done?: string }>;
}) {
  const { done } = await searchParams;
  const cats = await getCategories();

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Impor Produk Massal (CSV)</h1>

      {done && (
        <p className="mt-4 rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
          {done} produk berhasil diimpor.
        </p>
      )}

      <div className="mt-4 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <p>
          Satu produk per baris, kolom dipisah tanda <code className="rounded bg-secondary px-1">|</code> (pipe):
        </p>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-secondary p-2 text-xs">
nama | merk | kategori_slug | deskripsi | ikon | hShopee | uShopee | hTokopedia | uTokopedia | hTiktok | uTiktok | hBukalapak | uBukalapak
        </pre>
        <p className="mt-2">
          Slug kategori tersedia:{" "}
          <span className="text-foreground">{cats.map((c) => c.slug).join(", ")}</span>
        </p>
        <p className="mt-1">Baris kosong, diawali <code className="rounded bg-secondary px-1">#</code>, atau header (mulai &quot;nama&quot;) diabaikan. Harga dalam angka tanpa titik.</p>
      </div>

      <form action={importProductsCsv} className="mt-4">
        <textarea
          name="csv"
          rows={12}
          placeholder={
            "MCB Contoh 6A | Schneider | mcb-proteksi | MCB 6A SNI | ShieldCheck | 45000 | https://shopee.co.id/... | 47000 | https://tokopedia.com/... |  |  |  | "
          }
          className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs outline-none focus:border-primary"
        />
        <button
          type="submit"
          className="mt-3 h-11 rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90"
        >
          Impor Produk
        </button>
      </form>
    </div>
  );
}
