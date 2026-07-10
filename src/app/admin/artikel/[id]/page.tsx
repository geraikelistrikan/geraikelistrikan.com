import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { updateArticle } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { ArticleForm } from "@/components/admin/article-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit Artikel", robots: { index: false } };

export default async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await prisma.article.findUnique({
    where: { id },
    include: { tags: true, faqs: true },
  });
  if (!article) notFound();

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Edit Artikel</h1>
      <p className="text-sm text-muted-foreground">{article.title}</p>
      <ArticleForm action={updateArticle.bind(null, article.id)} article={article} />
    </div>
  );
}
