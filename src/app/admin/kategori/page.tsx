import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { createCategory, deleteCategory } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { CategoryForm } from "@/components/admin/category-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kategori", robots: { index: false } };

export default async function AdminCategories({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const cats = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Kategori</h1>

      {error === "hasproducts" && (
        <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          Tidak bisa menghapus kategori yang masih memiliki produk. Pindahkan/hapus produknya dulu.
        </p>
      )}

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50 text-left">
              <th className="p-3 font-semibold">Nama</th>
              <th className="p-3 font-semibold">Slug</th>
              <th className="p-3 font-semibold">Produk</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3 text-muted-foreground">{c.slug}</td>
                <td className="p-3 text-muted-foreground">{c._count.products}</td>
                <td className="p-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/kategori/${c.id}`}
                      className="grid h-8 w-8 place-items-center rounded-lg hover:bg-secondary"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <form action={deleteCategory}>
                      <input type="hidden" name="id" value={c.id} />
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

      <h2 className="mt-8 text-lg font-bold">Tambah Kategori</h2>
      <CategoryForm action={createCategory} />
    </div>
  );
}
