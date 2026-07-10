import type { Metadata } from "next";
import { getArticles } from "@/lib/repo";
import { ArticleCard } from "@/components/blog/article-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Blog & Panduan Kelistrikan",
  description:
    "Tips, panduan, dan edukasi kelistrikan dari para teknisi: memilih MCB, ukuran kabel, panel surya, hingga hemat listrik.",
  path: "/blog",
});

export default async function BlogPage() {
  const articles = await getArticles();
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Blog" }]} />
      <header className="mt-4 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Blog & Panduan</h1>
        <p className="mt-2 text-muted-foreground">
          Panduan praktis kelistrikan untuk hasil instalasi yang aman dan hemat.
        </p>
      </header>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <ArticleCard key={a.slug} article={a} />
        ))}
      </div>
    </div>
  );
}
