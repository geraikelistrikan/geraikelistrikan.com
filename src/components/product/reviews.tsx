import { Star } from "lucide-react";
import { submitReview } from "@/lib/review-actions";
import { formatDateID } from "@/lib/utils";

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
        />
      ))}
    </span>
  );
}

const inputCls =
  "h-10 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary";

export function Reviews({
  reviews,
  productSlug,
}: {
  reviews: ReviewItem[];
  productSlug: string;
}) {
  return (
    <section id="ulasan" className="mt-14 scroll-mt-20">
      <h2 className="mb-4 text-xl font-bold">Ulasan Pengguna ({reviews.length})</h2>

      {reviews.length > 0 ? (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{r.name}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDateID(r.createdAt.toISOString())}
                </span>
              </div>
              <div className="mt-1">
                <Stars rating={r.rating} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">
          Belum ada ulasan. Jadilah yang pertama memberi ulasan!
        </p>
      )}

      <div className="mt-8 rounded-2xl border border-border bg-card/50 p-5">
        <h3 className="font-semibold">Tulis Ulasan</h3>
        <form action={submitReview.bind(null, productSlug)} className="mt-4 space-y-3">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="name" required maxLength={60} placeholder="Nama Anda" className={inputCls} />
            <select name="rating" defaultValue="5" className={inputCls}>
              <option value="5">★★★★★ (5)</option>
              <option value="4">★★★★ (4)</option>
              <option value="3">★★★ (3)</option>
              <option value="2">★★ (2)</option>
              <option value="1">★ (1)</option>
            </select>
          </div>
          <textarea
            name="comment"
            required
            rows={3}
            maxLength={1000}
            placeholder="Bagikan pengalaman Anda dengan produk ini…"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="h-10 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:opacity-90"
          >
            Kirim Ulasan
          </button>
          <p className="text-xs text-muted-foreground">
            Ulasan akan tampil setelah disetujui moderator.
          </p>
        </form>
      </div>
    </section>
  );
}
