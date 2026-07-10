import type { Metadata } from "next";
import { Bot, Info } from "lucide-react";
import { Chat } from "@/components/ai/chat";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { getProducts } from "@/lib/repo";

export const metadata: Metadata = buildMetadata({
  title: "Asisten AI Kelistrikan",
  description:
    "Tanya kebutuhan listrik Anda ke Asisten AI Gerai Kelistrikan. Dapatkan rekomendasi produk yang tepat beserta perbandingan harga antar-marketplace.",
  path: "/asisten-ai",
});

export default async function AsistenAiPage() {
  const aiActive = Boolean(process.env.ANTHROPIC_API_KEY);
  const products = await getProducts();

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Asisten AI" }]} />

      <header className="mt-4 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
          <Bot className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Asisten AI Kelistrikan</h1>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">
            Jelaskan kebutuhan Anda, asisten akan merekomendasikan produk yang tepat dan
            membandingkan harganya lintas marketplace.
          </p>
        </div>
      </header>

      {!aiActive && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3.5 text-sm text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p>
            Mode rekomendasi katalog aktif. Untuk jawaban AI penuh, tambahkan{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">ANTHROPIC_API_KEY</code> pada
            file <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">.env.local</code>.
          </p>
        </div>
      )}

      <div className="mt-6">
        <Chat products={products} />
      </div>
    </div>
  );
}
