import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { calculators } from "@/lib/calculators";
import { Icon } from "@/components/icon";

export function CalculatorPreview() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {calculators.map((c) => (
        <Link
          key={c.slug}
          href={`/kalkulator/${c.slug}`}
          className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-md"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Icon name={c.icon} className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="flex items-center gap-1 font-semibold leading-tight">
              {c.title}
              <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
            </h3>
            <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{c.short}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
