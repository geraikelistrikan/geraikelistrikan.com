import Link from "next/link";
import { ArrowRight, Calculator, ShieldCheck, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { marketplaceList } from "@/config/site";
import { LiveStream } from "./live-stream";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 bg-grid opacity-[0.15]" />
      <div className="absolute -left-32 -top-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-10 -right-20 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />

      <div className="container-page relative grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Marketplace & panduan kelistrikan #1
          </span>
          <h1 className="mt-4 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Marketplace Produk Kelistrikan <span className="text-gradient">Terlengkap</span> Indonesia
          </h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">
            Bandingkan harga Shopee, Tokopedia, TikTok Shop, dan Bukalapak dalam satu tempat —
            dilengkapi kalkulator listrik, Project Builder, dan asisten AI.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/produk" className={buttonVariants({ size: "lg" })}>
              Jelajahi Produk <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/kalkulator" className={buttonVariants({ variant: "outline", size: "lg" })}>
              <Calculator className="h-4 w-4" /> Coba Kalkulator
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-success" /> Produk SNI
            </span>
            <span className="opacity-40">•</span>
            <span>Tersedia di:</span>
            {marketplaceList.map((m) => (
              <span key={m.id} className={`font-semibold ${m.textClass}`}>
                {m.name}
              </span>
            ))}
          </div>
        </div>

        <div className="animate-fade-up [animation-delay:120ms]">
          <LiveStream />
        </div>
      </div>
    </section>
  );
}
