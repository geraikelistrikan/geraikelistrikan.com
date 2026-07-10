const ICONS = ["ShieldCheck", "Cable", "ToggleRight", "Sun", "Lightbulb", "Gauge", "Plug", "Zap"];

const inputCls =
  "h-10 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary";
const areaCls = "w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary";

interface Art {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  icon: string;
  readingTime: number;
  tags: { tag: string }[];
  faqs: { question: string; answer: string }[];
}

export function ArticleForm({
  action,
  article,
}: {
  action: (formData: FormData) => void | Promise<void>;
  article?: Art;
}) {
  const editing = Boolean(article);
  const tagsText = article?.tags.map((t) => t.tag).join(", ") ?? "";
  const faqsText = article?.faqs.map((f) => `${f.question} | ${f.answer}`).join("\n") ?? "";

  return (
    <form action={action} className="mt-4 max-w-3xl space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Judul *</label>
          <input name="title" required defaultValue={article?.title} className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">
            Slug {editing ? "(tetap)" : "(kosong = otomatis)"}
          </label>
          <input
            name="slug"
            defaultValue={article?.slug}
            readOnly={editing}
            className={`${inputCls} ${editing ? "opacity-60" : ""}`}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Kategori</label>
          <input name="category" defaultValue={article?.category ?? "Tips"} className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Penulis</label>
          <input
            name="author"
            defaultValue={article?.author ?? "Tim Gerai Kelistrikan"}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Ikon</label>
          <select name="icon" defaultValue={article?.icon ?? "Lightbulb"} className={inputCls}>
            {ICONS.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Estimasi baca (menit)</label>
          <input
            name="readingTime"
            type="number"
            defaultValue={article?.readingTime ?? 5}
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Ringkasan (excerpt) *</label>
        <input name="excerpt" required defaultValue={article?.excerpt} className={inputCls} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">
          Isi Artikel (pisahkan paragraf dengan baris kosong)
        </label>
        <textarea name="content" rows={10} defaultValue={article?.content} className={areaCls} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Tag (pisahkan dengan koma)</label>
        <input name="tags" defaultValue={tagsText} className={inputCls} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">
          FAQ (satu per baris, format: Pertanyaan | Jawaban)
        </label>
        <textarea
          name="faqs"
          rows={4}
          defaultValue={faqsText}
          placeholder={"Apa itu MCB? | MCB adalah pengaman arus otomatis."}
          className={`${areaCls} font-mono text-xs`}
        />
      </div>

      <button
        type="submit"
        className="h-11 rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90"
      >
        {editing ? "Simpan Perubahan" : "Tambah Artikel"}
      </button>
    </form>
  );
}
