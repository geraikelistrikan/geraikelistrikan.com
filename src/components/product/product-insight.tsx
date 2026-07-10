import { ThumbsUp, ThumbsDown, Target, Sparkles } from "lucide-react";
import type { Product } from "@/types";
import { insightFor } from "@/lib/insight";

/** Auto/AI "review" summary: pros, cons, who-should-buy. Always renders
    (derives from catalog data when no stored insight). */
export function ProductInsight({ product }: { product: Product }) {
  const ins = insightFor(product);
  return (
    <section className="rounded-2xl border border-border p-5">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-bold">Ulasan Singkat</h2>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
          {ins.source === "ai" ? "Dirangkum AI" : "Otomatis"}
        </span>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-success">
            <ThumbsUp className="h-4 w-4" /> Kelebihan
          </p>
          <ul className="space-y-1.5">
            {ins.pros.map((x, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-destructive">
            <ThumbsDown className="h-4 w-4" /> Perlu diperhatikan
          </p>
          <ul className="space-y-1.5">
            {ins.cons.map((x, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" />
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {ins.bestFor && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-secondary/50 p-3 text-sm">
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            <strong>Cocok untuk:</strong> {ins.bestFor}
          </span>
        </p>
      )}

      <p className="mt-3 text-xs text-muted-foreground">
        Ringkasan disusun otomatis dari data katalog &amp; bukan saran teknis profesional.
      </p>
    </section>
  );
}
