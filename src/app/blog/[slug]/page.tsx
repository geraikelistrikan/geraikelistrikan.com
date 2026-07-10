import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, User } from "lucide-react";
import { getArticles, getArticleBySlug } from "@/lib/repo";
import { ArticleCard } from "@/components/blog/article-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata, articleLd, breadcrumbLd, faqLd } from "@/lib/seo";
import { formatDateID } from "@/lib/utils";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return buildMetadata({ title: "Artikel tidak ditemukan", path: `/blog/${slug}` });
  return buildMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/blog/${slug}`,
    keywords: article.tags,
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const related = (await getArticles()).filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <div className="container-page py-8">
      <Breadcrumbs
        items={[
          { name: "Beranda", href: "/" },
          { name: "Blog", href: "/blog" },
          { name: article.title },
        ]}
      />

      <article className="mx-auto mt-5 max-w-3xl">
        <Badge variant="primary">{article.category}</Badge>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          {article.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <User className="h-4 w-4" /> {article.author}
          </span>
          <span>{formatDateID(article.publishedAt)}</span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {article.readingTime} menit baca
          </span>
        </div>

        <div className="relative mt-6 grid aspect-[16/7] place-items-center overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-secondary via-card to-background">
          <div className="absolute inset-0 bg-grid opacity-40" />
          <Icon name={article.icon} className="relative h-16 w-16 text-primary" strokeWidth={1.3} />
        </div>

        <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-foreground/90">
          {article.content.split("\n\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {article.tags.map((t) => (
            <Badge key={t} variant="muted">
              #{t}
            </Badge>
          ))}
        </div>

        {article.faqs && article.faqs.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold">Pertanyaan Umum</h2>
            <div className="space-y-3">
              {article.faqs.map((f, i) => (
                <details key={i} className="group rounded-xl border border-border bg-card p-4">
                  <summary className="cursor-pointer list-none font-medium">
                    <span className="flex items-center justify-between gap-3">
                      {f.question}
                      <span className="text-muted-foreground transition-transform group-open:rotate-45">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </article>

      <section className="mx-auto mt-14 max-w-5xl">
        <h2 className="mb-4 text-xl font-bold">Artikel Lainnya</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {related.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </section>

      <JsonLd
        data={[
          articleLd(article),
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: article.title, path: `/blog/${article.slug}` },
          ]),
          ...(article.faqs && article.faqs.length > 0 ? [faqLd(article.faqs)] : []),
        ]}
      />
    </div>
  );
}
