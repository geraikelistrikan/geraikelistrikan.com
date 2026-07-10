import Link from "next/link";
import { ArrowRight, Bot, GitCompare, Sparkles } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { TrustBar } from "@/components/home/trust-bar";
import { CategoryGrid } from "@/components/home/category-grid";
import { CalculatorPreview } from "@/components/home/calculator-preview";
import { ProductGrid } from "@/components/product/product-grid";
import { ArticleCard } from "@/components/blog/article-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";
import { getFeaturedProducts, getTrendingProducts, getProducts, getArticles } from "@/lib/repo";
import { itemListLd } from "@/lib/seo";

export default async function Home() {
  const [trending, featured, products, articles] = await Promise.all([
    getTrendingProducts(),
    getFeaturedProducts(),
    getProducts(),
    getArticles(),
  ]);

  return (
    <>
      <Hero />

      <section className="container-page py-8">
        <TrustBar />
      </section>

      <section className="container-page py-8">
        <SectionHeading
          eyebrow="Kategori"
          title="Jelajahi Kategori Produk"
          description="Dari proteksi, kabel, hingga panel surya — semua kebutuhan listrik dalam satu tempat."
          href="/produk"
        />
        <CategoryGrid />
      </section>

      <section className="container-page py-8">
        <SectionHeading
          eyebrow="Paling Dicari"
          title="Produk Trending"
          description="Produk dengan penjualan dan pencarian tertinggi minggu ini."
          href="/produk?sort=trending"
        />
        <ProductGrid products={trending} />
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="container-page py-12">
          <SectionHeading
            eyebrow="Rekomendasi"
            title="Produk Pilihan"
            description="Kurasi produk berkualitas dengan harga terbaik lintas marketplace."
            href="/produk"
          />
          <ProductGrid products={featured} />
        </div>
      </section>

      {/* AI Assistant + Comparison promo */}
      <section className="container-page py-12">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/15 via-card to-card p-7">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/20 blur-2xl" />
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Bot className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-xl font-bold">Bingung pilih produk listrik?</h3>
            <p className="mt-1.5 text-muted-foreground">
              Tanyakan kebutuhan Anda ke Asisten AI. Dapatkan rekomendasi produk &amp; daftar belanja
              otomatis dalam sekejap.
            </p>
            <Link href="/asisten-ai" className={buttonVariants({ className: "mt-5" })}>
              <Sparkles className="h-4 w-4" /> Coba Asisten AI
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-accent/15 via-card to-card p-7">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/20 blur-2xl" />
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-accent-foreground">
              <GitCompare className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-xl font-bold">Bandingkan sebelum membeli</h3>
            <p className="mt-1.5 text-muted-foreground">
              Adu spesifikasi, harga, dan rating beberapa produk berdampingan untuk keputusan yang
              tepat.
            </p>
            <Link
              href="/bandingkan"
              className={buttonVariants({ variant: "outline", className: "mt-5" })}
            >
              Bandingkan Produk <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-8">
        <SectionHeading
          eyebrow="Alat Bantu"
          title="Kalkulator Listrik"
          description="Hitung kebutuhan kabel, MCB, panel surya, dan biaya listrik secara akurat & gratis."
          href="/kalkulator"
        />
        <CalculatorPreview />
      </section>

      <section className="container-page py-12">
        <SectionHeading
          eyebrow="Edukasi"
          title="Artikel & Panduan Terbaru"
          description="Tips dan panduan kelistrikan dari para teknisi untuk hasil instalasi terbaik."
          href="/blog"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {articles.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </section>

      <JsonLd data={itemListLd(products)} />
    </>
  );
}
