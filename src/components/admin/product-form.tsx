import { marketplaceList } from "@/config/site";
import { PhotoInput } from "@/components/admin/photo-input";

const ICONS = [
  "ShieldCheck",
  "Cable",
  "ToggleRight",
  "Sun",
  "Lightbulb",
  "Package",
  "Gauge",
  "BatteryCharging",
  "Plug",
  "Power",
  "Anchor",
  "Cpu",
  "Zap",
];

interface OfferDefault {
  marketplace: string;
  price: number;
  originalPrice: number | null;
  affiliateUrl: string;
  isOfficial: boolean;
  inStock: boolean;
}

interface FormProduct {
  name: string;
  slug: string;
  brand: string;
  categoryId: string;
  icon: string;
  shortDescription: string;
  description: string;
  rating: number;
  reviewCount: number;
  featured: boolean;
  trending: boolean;
  specs: { label: string; value: string }[];
  tags: { tag: string }[];
  images?: { url: string }[];
  videoUrl?: string | null;
  offers: OfferDefault[];
  saleMode?: string;
  directPrice?: number | null;
  stock?: number | null;
  weightGram?: number | null;
  sku?: string | null;
}

const inputCls =
  "h-10 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary";
const labelCls = "mb-1 block text-sm font-medium";

export function ProductForm({
  action,
  product,
  categories,
}: {
  action: (formData: FormData) => void | Promise<void>;
  product?: FormProduct;
  categories: { slug: string; name: string }[];
}) {
  const specsText = product?.specs.map((s) => `${s.label}: ${s.value}`).join("\n") ?? "";
  const tagsText = product?.tags.map((t) => t.tag).join(", ") ?? "";
  const imagesText = product?.images?.map((i) => i.url).join("\n") ?? "";
  const offerFor = (m: string) => product?.offers.find((o) => o.marketplace === m);

  return (
    <form action={action} className="mt-6 space-y-8">
      {/* Basic */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Nama Produk *</label>
          <input name="name" required defaultValue={product?.name} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Slug (kosongkan = otomatis)</label>
          <input name="slug" defaultValue={product?.slug} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Merk</label>
          <input name="brand" defaultValue={product?.brand} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Kategori *</label>
          <select name="category" required defaultValue={product?.categoryId} className={inputCls}>
            <option value="" disabled>
              Pilih kategori…
            </option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Ikon</label>
          <select name="icon" defaultValue={product?.icon ?? "Zap"} className={inputCls}>
            {ICONS.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-5">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" defaultChecked={product?.featured} /> Pilihan
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="trending" defaultChecked={product?.trending} /> Trending
          </label>
        </div>
        <div>
          <label className={labelCls}>Rating (0–5)</label>
          <input
            name="rating"
            type="number"
            step="0.1"
            defaultValue={product?.rating ?? 4.8}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Jumlah Ulasan</label>
          <input
            name="reviewCount"
            type="number"
            defaultValue={product?.reviewCount ?? 0}
            className={inputCls}
          />
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <label className={labelCls}>Deskripsi Singkat *</label>
          <input
            name="shortDescription"
            required
            defaultValue={product?.shortDescription}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Deskripsi Lengkap</label>
          <textarea
            name="description"
            rows={4}
            defaultValue={product?.description}
            className={`${inputCls} h-auto py-2`}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Spesifikasi (satu per baris, format Label: Nilai)</label>
            <textarea
              name="specs"
              rows={5}
              defaultValue={specsText}
              placeholder={"Rating Arus: 10 A\nBreaking Capacity: 4.5 kA"}
              className={`${inputCls} h-auto py-2 font-mono text-xs`}
            />
          </div>
          <div>
            <label className={labelCls}>Tag (pisahkan dengan koma)</label>
            <input name="tags" defaultValue={tagsText} className={inputCls} />
          </div>
        </div>
      </section>

      {/* Photos & video */}
      <section>
        <h2 className="mb-3 font-semibold">Foto & Video Produk</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Unggah Foto (boleh beberapa)</label>
            <PhotoInput />
          </div>
          <div>
            <label className={labelCls}>Link Video (YouTube atau MP4)</label>
            <input
              name="videoUrl"
              defaultValue={product?.videoUrl ?? ""}
              placeholder="https://youtu.be/… atau https://…/video.mp4"
              className={inputCls}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className={labelCls}>atau URL Foto (satu per baris)</label>
          <textarea
            name="imageUrls"
            rows={3}
            defaultValue={imagesText}
            placeholder={"https://cf.shopee.co.id/file/…\n/uploads/…"}
            className={`${inputCls} h-auto py-2 font-mono text-xs`}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Foto yang sudah ada tampil di sini. Hapus baris untuk menghapus foto; foto unggahan baru
            ditambahkan di urutan depan.
          </p>
        </div>
      </section>

      {/* Offers */}
      <section>
        <h2 className="mb-3 font-semibold">Harga & Link Afiliasi per Marketplace</h2>
        <div className="space-y-3">
          {marketplaceList.map((m) => {
            const o = offerFor(m.id);
            return (
              <div
                key={m.id}
                className="grid items-end gap-2 rounded-xl border border-border p-3 sm:grid-cols-[120px_1fr_1fr_2fr_auto]"
              >
                <span className={`text-sm font-bold ${m.textClass}`}>{m.name}</span>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Harga</label>
                  <input
                    name={`price_${m.id}`}
                    type="number"
                    defaultValue={o?.price ?? ""}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Harga coret</label>
                  <input
                    name={`original_${m.id}`}
                    type="number"
                    defaultValue={o?.originalPrice ?? ""}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Link afiliasi</label>
                  <input
                    name={`url_${m.id}`}
                    defaultValue={o?.affiliateUrl ?? ""}
                    placeholder="https://…"
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1 pb-1 text-xs">
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" name={`official_${m.id}`} defaultChecked={o?.isOfficial} />{" "}
                    Official
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      name={`stock_${m.id}`}
                      defaultChecked={o ? o.inStock !== false : true}
                    />{" "}
                    Stok
                  </label>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Isi minimal satu marketplace (harga &gt; 0 dan link). Baris kosong diabaikan.
        </p>
      </section>

      {/* Direct sales (dormant) */}
      <section className="rounded-xl border border-dashed border-border p-4">
        <h2 className="mb-1 font-semibold">Jual Langsung (Opsional)</h2>
        <p className="mb-4 text-xs text-muted-foreground">
          Untuk persiapan masa depan. Tetap tersimpan walau fitur toko belum aktif — aktifkan di{" "}
          <a href="/admin/pesanan" className="underline">
            Pesanan &amp; Mode Toko
          </a>
          . Selama Mode Toko nonaktif, data ini tidak ditampilkan ke pengunjung.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelCls}>Mode Penjualan</label>
            <select
              name="saleMode"
              defaultValue={product?.saleMode ?? "affiliate"}
              className={inputCls}
            >
              <option value="affiliate">Afiliasi saja (default)</option>
              <option value="direct">Jual langsung saja</option>
              <option value="both">Keduanya</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Harga Jual Langsung (Rp)</label>
            <input
              name="directPrice"
              type="number"
              min={0}
              defaultValue={product?.directPrice ?? ""}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Stok</label>
            <input
              name="stock"
              type="number"
              min={0}
              defaultValue={product?.stock ?? 0}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Berat (gram)</label>
            <input
              name="weightGram"
              type="number"
              min={0}
              defaultValue={product?.weightGram ?? ""}
              placeholder="untuk ongkir"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>SKU</label>
            <input name="sku" defaultValue={product?.sku ?? ""} className={inputCls} />
          </div>
        </div>
      </section>

      <div className="flex gap-3">
        <button
          type="submit"
          className="h-11 rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90"
        >
          Simpan Produk
        </button>
        <a
          href="/admin"
          className="grid h-11 place-items-center rounded-lg border border-border px-6 text-sm hover:bg-secondary"
        >
          Batal
        </a>
      </div>
    </form>
  );
}
