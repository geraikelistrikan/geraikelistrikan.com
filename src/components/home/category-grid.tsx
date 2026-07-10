import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCategoriesWithCounts } from "@/lib/repo";
import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

export async function CategoryGrid() {
  const categories = await getCategoriesWithCounts();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((c) => (
        <Link
          key={c.slug}
          href={`/kategori/${c.slug}`}
          className={cn(
            "group relative overflow-hidden rounded-xl border border-border bg-gradient-to-br p-4 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg",
            c.gradient,
          )}
        >
          <div className="flex items-start justify-between">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-background/70 text-primary shadow-sm">
              <Icon name={c.icon} className="h-6 w-6" strokeWidth={1.6} />
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-all group-hover:text-primary" />
          </div>
          <h3 className="mt-3 font-semibold leading-tight">{c.name}</h3>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.description}</p>
          <p className="mt-2 text-xs font-semibold text-primary">{c.count} produk</p>
        </Link>
      ))}
    </div>
  );
}
