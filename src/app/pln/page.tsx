import type { Metadata } from "next";
import Link from "next/link";
import { Zap, PlugZap, ArrowUpCircle, RefreshCw } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { getProducts } from "@/lib/repo";
import { byCategory } from "@/lib/catalog-pick";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/types";

export const metadata: Metadata = buildMetadata({
  title: "PLN Assistant — Tambah Daya, Pasang Baru & Migrasi Prabayar",
  description:
    "Panduan layanan PLN: tambah daya, pasang listrik baru, dan migrasi ke prabayar (token). Lengkap dengan langkah, syarat, dan produk kelistrikan yang dibutuhkan.",
  path: "/pln",
});

export default async function PlnPage() {
  const products = await getProducts();

  const scenarios = [
    {
      id: "tambah-daya",
      icon: <ArrowUpCircle className="h-6 w-6" />,
      title: "Tambah Daya",
      desc: "Naikkan daya saat MCB sering jeglek atau menambah beban (AC, pompa, dapur listrik).",
      steps: [
        "Cek daya saat ini & hitung kebutuhan (gunakan Project Builder).",
        "Ajukan via PLN Mobile / 123 — pilih daya tujuan (mis. 1300 → 2200 VA).",
        "Bayar biaya penyambungan → petugas mengganti MCB pembatas.",
      ],
      picks: byCategory(products, "mcb-proteksi", { match: /mcb/, limit: 2 }),
    },
    {
      id: "pasang-baru",
      icon: <PlugZap className="h-6 w-6" />,
      title: "Pasang Baru",
      desc: "Sambungan listrik untuk bangunan baru — butuh instalasi ber-SLO lebih dulu.",
      steps: [
        "Selesaikan instalasi & urus SLO (lihat SLO Assistant).",
        "Daftar pasang baru via PLN Mobile, lampirkan SLO & ID pelanggan.",
        "Bayar biaya → penyambungan & pemasangan kWh meter.",
      ],
      picks: byCategory(products, "panel-box", { limit: 1 }).concat(
        byCategory(products, "grounding", { match: /rod|batang/, limit: 1 }),
      ),
    },
    {
      id: "migrasi-prabayar",
      icon: <RefreshCw className="h-6 w-6" />,
      title: "Migrasi Prabayar",
      desc: "Beralih dari pascabayar ke prabayar (token) agar pemakaian lebih terkontrol.",
      steps: [
        "Ajukan migrasi via PLN Mobile / kantor PLN.",
        "Petugas mengganti kWh meter dengan meter prabayar.",
        "Isi token listrik sesuai kebutuhan.",
      ],
      picks: byCategory(products, "stabilizer-ups", { limit: 1 }),
    },
  ];

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "PLN Assistant" }]} />

      <header className="mt-4 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
          <Zap className="h-6 w-6" fill="currentColor" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">PLN Assistant</h1>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">
            Panduan praktis layanan PLN yang paling sering dibutuhkan, beserta produk kelistrikan
            pendukungnya.
          </p>
        </div>
      </header>

      <div className="mt-8 space-y-8">
        {scenarios.map((s) => (
          <section key={s.id} id={s.id} className="rounded-2xl border border-border p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                {s.icon}
              </span>
              <div>
                <h2 className="text-lg font-bold">{s.title}</h2>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            </div>
            <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm">
              {s.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            {s.picks.length > 0 && (
              <div className="mt-5">
                <p className="mb-3 text-sm font-semibold">Produk yang dibutuhkan</p>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {s.picks.map((p: Product) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>

      <p className="mt-8 rounded-xl border border-border bg-card/50 p-4 text-sm text-muted-foreground">
        Untuk menyusun daftar belanja instalasi lengkap, gunakan{" "}
        <Link href="/rekomendasi" className="font-medium text-primary hover:underline">
          Project Builder
        </Link>
        . Untuk syarat sertifikasi, lihat{" "}
        <Link href="/slo" className="font-medium text-primary hover:underline">
          SLO Assistant
        </Link>
        .
      </p>
    </div>
  );
}
