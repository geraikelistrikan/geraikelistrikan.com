import { getSettings } from "@/lib/repo";
import { updateFooterSettings } from "@/lib/admin-actions";
import { siteConfig } from "@/config/site";
import { AdminHeader } from "@/components/admin/admin-header";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pengaturan Footer", robots: { index: false } };

const inputCls =
  "h-11 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary";
const areaCls = "w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary";
const labelCls = "mb-1 block text-sm font-medium";

export default async function FooterSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const s = await getSettings();

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Pengaturan Footer</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Ubah informasi & tautan yang tampil di footer seluruh halaman.
      </p>

      {saved && (
        <p className="mt-4 rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
          Pengaturan footer tersimpan.
        </p>
      )}

      <form action={updateFooterSettings} className="mt-6 max-w-2xl space-y-5">
        <div>
          <label className={labelCls}>Deskripsi singkat</label>
          <textarea
            name="footer_description"
            rows={3}
            defaultValue={s.footer_description || siteConfig.description}
            className={areaCls}
          />
        </div>
        <div>
          <label className={labelCls}>Disclosure Afiliasi</label>
          <textarea
            name="footer_disclosure"
            rows={3}
            defaultValue={s.footer_disclosure}
            placeholder="Teks disclosure afiliasi (kosong = pakai teks bawaan)"
            className={areaCls}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Email kontak</label>
            <input
              name="footer_email"
              defaultValue={s.footer_email || siteConfig.contactEmail}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Teks baris bawah</label>
            <input
              name="footer_copyright"
              defaultValue={s.footer_copyright}
              placeholder="Dibuat untuk teknisi & pemilik rumah Indonesia ⚡"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Nomor WhatsApp (tombol mengambang)</label>
            <input
              name="whatsapp_number"
              defaultValue={s.whatsapp_number}
              placeholder="08xxxxxxxxxx (kosong = tombol disembunyikan)"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold">Tautan Sosial</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>YouTube</label>
              <input name="social_youtube" defaultValue={s.social_youtube || siteConfig.social.youtube} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>TikTok</label>
              <input name="social_tiktok" defaultValue={s.social_tiktok || siteConfig.social.tiktok} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Instagram</label>
              <input name="social_instagram" defaultValue={s.social_instagram || siteConfig.social.instagram} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Shopee</label>
              <input name="social_shopee" defaultValue={s.social_shopee || siteConfig.social.shopee} className={inputCls} />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="h-11 rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90"
        >
          Simpan Footer
        </button>
      </form>
    </div>
  );
}
