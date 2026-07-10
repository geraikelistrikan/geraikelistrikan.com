import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { calculators, getCalculator } from "@/lib/calculators";
import { getCategoryBySlug } from "@/lib/repo";
import { CalculatorWidget } from "@/components/calculators/registry";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Icon } from "@/components/icon";
import { buttonVariants } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata, breadcrumbLd, faqLd } from "@/lib/seo";
import type { FaqItem } from "@/types";

const faqsBySlug: Record<string, FaqItem[]> = {
  "kw-ke-va": [
    {
      question: "Kenapa kW perlu dikonversi ke VA?",
      answer:
        "Kapasitas genset, UPS, dan daya tersambung PLN dinyatakan dalam VA/kVA (daya semu), sedangkan beban perangkat sering tertera dalam Watt (daya nyata). Konversi diperlukan agar pemilihan kapasitas tepat.",
    },
    {
      question: "Berapa faktor daya yang umum dipakai?",
      answer:
        "Untuk rumah tangga umumnya 0.8, sedangkan instalasi industri dengan koreksi faktor daya bisa 0.85–0.95.",
    },
  ],
  "va-ke-kw": [
    {
      question: "Apa arti daya semu (VA) dan daya nyata (kW)?",
      answer:
        "Daya semu (VA) adalah total daya yang dipasok, sedangkan daya nyata (kW) adalah daya yang benar-benar dipakai untuk kerja. Hubungannya: kW = VA × faktor daya.",
    },
  ],
  "ukuran-kabel": [
    {
      question: "Apa itu KHA kabel?",
      answer:
        "KHA (Kemampuan Hantar Arus) adalah arus maksimum yang aman dialirkan kabel tanpa panas berlebih. Pilih kabel dengan KHA di atas arus rancang beban Anda.",
    },
    {
      question: "Apakah perlu memperhitungkan jarak kabel?",
      answer:
        "Ya. Untuk jarak jauh, rugi tegangan (voltage drop) bisa signifikan sehingga kabel mungkin perlu dinaikkan ukurannya meski KHA sudah cukup.",
    },
  ],
  "sizing-mcb": [
    {
      question: "Bagaimana MCB dihitung dari daya VA?",
      answer:
        "Arus = Daya (VA) ÷ Tegangan. Untuk 1 fasa: 5500 VA ÷ 220 V = 25 A → MCB 25 A. Inilah cara PLN menetapkan MCB sesuai daya tersambung. Jika Anda memasukkan daya dalam Watt, kalkulator membaginya dengan faktor daya terlebih dahulu.",
    },
    {
      question: "Bolehkah memasang MCB lebih besar agar tidak sering jepret?",
      answer:
        "Tidak disarankan. MCB harus melindungi kabel; MCB terlalu besar membuat kabel bisa panas berlebih sebelum MCB trip. Naikkan ukuran kabel bila perlu kapasitas lebih besar.",
    },
  ],
  "panel-surya": [
    {
      question: "Berapa jam matahari puncak di Indonesia?",
      answer: "Rata-rata 4–5 jam per hari, tergantung lokasi dan musim.",
    },
    {
      question: "Berapa DoD yang aman untuk baterai?",
      answer:
        "Aki basah (lead-acid) sebaiknya maksimal 50% (DoD 0.5), sedangkan baterai lithium bisa hingga 80% (DoD 0.8) untuk umur pakai optimal.",
    },
  ],
  "beban-listrik": [
    {
      question: "Bagaimana cara mengetahui daya perangkat?",
      answer:
        "Lihat label/nameplate perangkat (biasanya tertera Watt atau VA). Untuk AC, gunakan ukuran PK: ½ PK ≈ 400W, 1 PK ≈ 750W.",
    },
    {
      question: "Apakah estimasi biaya sudah termasuk pajak & abonemen?",
      answer:
        "Estimasi ini menghitung biaya pemakaian energi (kWh × tarif). Tagihan asli dapat mencakup PPJ, abonemen, dan pembulatan.",
    },
  ],
};

const categoryBySlug: Record<string, string> = {
  "kw-ke-va": "stabilizer-ups",
  "va-ke-kw": "stabilizer-ups",
  "ukuran-kabel": "kabel",
  "sizing-mcb": "mcb-proteksi",
  "panel-surya": "panel-surya",
  "beban-listrik": "lampu-led",
};

export function generateStaticParams() {
  return calculators.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calc = getCalculator(slug);
  if (!calc) return buildMetadata({ title: "Kalkulator tidak ditemukan", path: `/kalkulator/${slug}` });
  return buildMetadata({ title: calc.title, description: calc.description, path: `/kalkulator/${slug}` });
}

export default async function CalculatorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const calc = getCalculator(slug);
  if (!calc) notFound();

  const faqs = faqsBySlug[slug] ?? [];
  const category = await getCategoryBySlug(categoryBySlug[slug] ?? "");
  const others = calculators.filter((c) => c.slug !== slug).slice(0, 3);

  return (
    <div className="container-page py-8">
      <Breadcrumbs
        items={[
          { name: "Beranda", href: "/" },
          { name: "Kalkulator", href: "/kalkulator" },
          { name: calc.title },
        ]}
      />

      <header className="mt-4 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon name={calc.icon} className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{calc.title}</h1>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">{calc.description}</p>
        </div>
      </header>

      <div className="mt-8">
        <CalculatorWidget slug={slug} />
      </div>

      {category && (
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-card p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold">Butuh produknya?</p>
              <p className="text-sm text-muted-foreground">
                Banding harga {category.name.toLowerCase()} dari semua marketplace.
              </p>
            </div>
          </div>
          <Link href={`/kategori/${category.slug}`} className={buttonVariants({})}>
            Lihat {category.name} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {faqs.length > 0 && (
        <section className="mt-12 max-w-3xl">
          <h2 className="mb-4 text-xl font-bold">Pertanyaan Umum</h2>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <details key={i} className="group rounded-xl border border-border bg-card p-4">
                <summary className="cursor-pointer list-none font-medium marker:hidden">
                  <span className="flex items-center justify-between gap-3">
                    {f.question}
                    <span className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
                  </span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-bold">Kalkulator Lainnya</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {others.map((c) => (
            <Link
              key={c.slug}
              href={`/kalkulator/${c.slug}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <Icon name={c.icon} className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">{c.title}</span>
            </Link>
          ))}
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Kalkulator", path: "/kalkulator" },
            { name: calc.title, path: `/kalkulator/${slug}` },
          ]),
          ...(faqs.length > 0 ? [faqLd(faqs)] : []),
        ]}
      />
    </div>
  );
}
