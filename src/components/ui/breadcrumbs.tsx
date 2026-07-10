import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
          {it.href ? (
            <Link href={it.href} className="transition-colors hover:text-foreground">
              {it.name}
            </Link>
          ) : (
            <span className="font-medium text-foreground">{it.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
