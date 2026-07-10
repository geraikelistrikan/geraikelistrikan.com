import { getCategories } from "@/lib/repo";
import { createProduct } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tambah Produk", robots: { index: false } };

export default async function NewProductPage() {
  const categories = await getCategories();
  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Tambah Produk</h1>
      <ProductForm action={createProduct} categories={categories} />
    </div>
  );
}
