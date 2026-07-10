import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { createArticle, deleteArticle } from "@/lib/admin-actions";
import { formatDateID } from "@/lib/utils";
import { AdminHeader } from "@/components/admin/admin-header";
import { ArticleForm } from "@/components/admin/article-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Artikel", robots: { index: false } };

export default async function AdminArticles() {
  const articles = await prisma.article.findMany({ orderBy: { publishedAt: "desc" } });

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Artikel</h1>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50 text-left">
              <th className="p-3 font-semibold">Judul</th>
              <th className="p-3 font-semibold">Kategori</th>
              <th className="p-3 font-semibold">Tanggal</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.id} className="border-b border-border last:border-0">
                <td className="p-3 font-medium">{a.title}</td>
                <td className="p-3 text-muted-foreground">{a.category}</td>
                <td className="p-3 text-muted-foreground">
                  {formatDateID(a.publishedAt.toISOString())}
                </td>
                <td className="p-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/artikel/${a.id}`}
                      className="grid h-8 w-8 place-items-center rounded-lg hover:bg-secondary"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <form action={deleteArticle}>
                      <input type="hidden" name="id" value={a.id} />
                      <button
                        className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 text-lg font-bold">Tambah Artikel</h2>
      <ArticleForm action={createArticle} />
    </div>
  );
}
