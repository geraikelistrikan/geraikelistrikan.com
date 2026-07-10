import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCategories } from "@/lib/repo";
import { updateProduct, generateInsight } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit Produk", robots: { index: false } };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      specs: { orderBy: { position: "asc" } },
      tags: true,
      offers: true,
      images: { orderBy: { position: "asc" } },
    },
  });
  if (!product) notFound();

  const categories = await getCategories();
  return (
    <div>
      <AdminHeader />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Edit Produk</h1>
          <p className="text-sm text-muted-foreground">{product.name}</p>
        </div>
        <form action={generateInsight}>
          <input type="hidden" name="id" value={product.id} />
          <button className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-secondary">
            ✨ Generate Ulasan AI
          </button>
        </form>
      </div>
      <ProductForm
        action={updateProduct.bind(null, product.id)}
        product={product}
        categories={categories}
      />
    </div>
  );
}
