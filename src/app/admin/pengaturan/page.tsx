import { Radio } from "lucide-react";
import { getSettings } from "@/lib/repo";
import { updateSettings } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pengaturan Live", robots: { index: false } };

const inputCls =
  "h-11 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const s = await getSettings();

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Pengaturan Live</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Atur area Live Shopping yang tampil di homepage.
      </p>

      {saved && (
        <p className="mt-4 rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
          Pengaturan tersimpan.
        </p>
      )}

      <form action={updateSettings} className="mt-6 max-w-2xl space-y-5">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <Radio className="h-5 w-5 text-red-500" /> Live Shopping
        </div>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="live_active" defaultChecked={s.live_active === "1"} />
          Aktifkan / sedang LIVE (tampilkan player & badge LIVE)
        </label>

        <div>
          <label className="mb-1 block text-sm font-medium">Judul</label>
          <input name="live_title" defaultValue={s.live_title ?? "Live Shopping"} className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Subjudul</label>
          <input
            name="live_subtitle"
            defaultValue={s.live_subtitle ?? "Promo & demo produk"}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Link Embed (YouTube/TikTok)</label>
          <input
            name="live_embed_url"
            defaultValue={s.live_embed_url ?? ""}
            placeholder="https://www.youtube.com/watch?v=… atau /embed/…"
            className={inputCls}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Link YouTube biasa otomatis dikonversi ke bentuk embed. Kosong = tampilkan placeholder.
          </p>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Link “Tonton sekarang”</label>
          <input
            name="live_watch_url"
            defaultValue={s.live_watch_url ?? ""}
            placeholder="https://shopee.co.id/… (live afiliasi)"
            className={inputCls}
          />
        </div>

        <button
          type="submit"
          className="h-11 rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90"
        >
          Simpan Pengaturan
        </button>
      </form>
    </div>
  );
}
