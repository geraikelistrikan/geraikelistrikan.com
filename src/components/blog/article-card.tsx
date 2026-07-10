import Link from "next/link";
import { Clock } from "lucide-react";
import type { Article } from "@/types";
import { Icon } from "@/components/icon";
import { formatDateID } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative grid aspect-[16/9] place-items-center overflow-hidden bg-gradient-to-br from-secondary via-card to-background">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <Icon name={article.icon} className="relative h-12 w-12 text-primary" strokeWidth={1.4} />
        <Badge variant="primary" className="absolute left-3 top-3 backdrop-blur">
          {article.category}
        </Badge>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-semibold leading-snug group-hover:text-primary">
          {article.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
        <div className="mt-auto flex items-center gap-3 pt-3 text-xs text-muted-foreground">
          <span>{formatDateID(article.publishedAt)}</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {article.readingTime} mnt baca
          </span>
        </div>
      </div>
    </Link>
  );
}
