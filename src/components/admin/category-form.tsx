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

const GRADIENTS = [
  "from-blue-500/15 to-blue-500/0",
  "from-amber-500/15 to-amber-500/0",
  "from-emerald-500/15 to-emerald-500/0",
  "from-violet-500/15 to-violet-500/0",
  "from-rose-500/15 to-rose-500/0",
  "from-cyan-500/15 to-cyan-500/0",
  "from-orange-500/15 to-orange-500/0",
  "from-lime-500/15 to-lime-500/0",
  "from-sky-500/15 to-sky-500/0",
  "from-fuchsia-500/15 to-fuchsia-500/0",
  "from-teal-500/15 to-teal-500/0",
  "from-indigo-500/15 to-indigo-500/0",
];

const inputCls =
  "h-10 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary";

interface Cat {
  slug: string;
  name: string;
  description: string;
  icon: string;
  gradient: string;
}

export function CategoryForm({
  action,
  category,
}: {
  action: (formData: FormData) => void | Promise<void>;
  category?: Cat;
}) {
  const editing = Boolean(category);
  return (
    <form action={action} className="mt-4 grid max-w-2xl gap-4 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-sm font-medium">Nama *</label>
        <input name="name" required defaultValue={category?.name} className={inputCls} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">
          Slug {editing ? "(tetap)" : "(kosong = otomatis)"}
        </label>
        <input
          name="slug"
          defaultValue={category?.slug}
          readOnly={editing}
          className={`${inputCls} ${editing ? "opacity-60" : ""}`}
        />
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1 block text-sm font-medium">Deskripsi</label>
        <input name="description" defaultValue={category?.description} className={inputCls} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Ikon</label>
        <select name="icon" defaultValue={category?.icon ?? "Zap"} className={inputCls}>
          {ICONS.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Gradien</label>
        <select name="gradient" defaultValue={category?.gradient ?? GRADIENTS[0]} className={inputCls}>
          {GRADIENTS.map((g) => (
            <option key={g} value={g}>
              {g.replace("from-", "").replace(" to-", " → ")}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <button
          type="submit"
          className="h-10 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:opacity-90"
        >
          {editing ? "Simpan Perubahan" : "Tambah Kategori"}
        </button>
      </div>
    </form>
  );
}
