import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { updateCategory } from "@/lib/admin-actions";
import { AdminHeader } from "@/components/admin/admin-header";
import { CategoryForm } from "@/components/admin/category-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit Kategori", robots: { index: false } };

export default async function EditCategory({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) notFound();

  return (
    <div>
      <AdminHeader />
      <h1 className="text-2xl font-extrabold tracking-tight">Edit Kategori</h1>
      <CategoryForm action={updateCategory.bind(null, category.id)} category={category} />
    </div>
  );
}
