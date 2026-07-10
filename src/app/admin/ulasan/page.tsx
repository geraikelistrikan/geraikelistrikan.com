import { Check, Star, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { approveReview, deleteReview } from "@/lib/admin-actions";
import { formatDateID } from "@/lib/utils";
import { AdminHeader } from "@/components/admin/admin-header";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ulasan", robots: { index: false } };

export default async function AdminReviews() {
  const reviews = await prisma.review.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: [{ approved: "asc" }, { createdAt: "desc" }],
  });
  const pending = reviews.filter((r) => !r.approved).length;

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">
        Ulasan{" "}
        <span className="text-base font-normal text-muted-foreground">
          ({pending} menunggu moderasi)
        </span>
      </h1>

      {reviews.length === 0 ? (
        <p className="mt-5 text-muted-foreground">Belum ada ulasan masuk.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{r.name}</span>
                  <span className="flex">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${i <= r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
                      />
                    ))}
                  </span>
                  {r.approved ? (
                    <Badge variant="success">Tampil</Badge>
                  ) : (
                    <Badge variant="accent">Menunggu</Badge>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {formatDateID(r.createdAt.toISOString())}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Produk: <span className="font-medium text-foreground">{r.product.name}</span>
              </p>
              <div className="mt-3 flex gap-2">
                {!r.approved && (
                  <form action={approveReview}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className="flex items-center gap-1.5 rounded-lg bg-success px-3 py-1.5 text-sm font-semibold text-success-foreground hover:opacity-90">
                      <Check className="h-3.5 w-3.5" /> Setujui
                    </button>
                  </form>
                )}
                <form action={deleteReview}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" /> Hapus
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
