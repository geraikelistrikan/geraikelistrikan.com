import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export function ProsePage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated?: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: title }]} />
      <article className="mx-auto mt-5 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {updated && (
          <p className="mt-2 text-sm text-muted-foreground">Terakhir diperbarui: {updated}</p>
        )}
        {intro && <p className="mt-4 text-lg text-muted-foreground">{intro}</p>}
        <div className="prose-legal mt-6">{children}</div>
      </article>
    </div>
  );
}
