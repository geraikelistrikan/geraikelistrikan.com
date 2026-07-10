/* Product "review" insight: pros / cons / who-should-buy.
   - deriveInsight(): heuristic from specs/tags/price — always available, no AI.
   - generateInsightAI(): better copy via Claude when ANTHROPIC_API_KEY is set.
   Stored as JSON in Product.aiInsight; the product page shows it (falling back to
   the heuristic when none is stored). */

import type { Product } from "@/types";

export interface ProductInsight {
  pros: string[];
  cons: string[];
  bestFor: string;
  source: "ai" | "auto";
}

export function parseInsight(json: string | null | undefined): ProductInsight | null {
  if (!json) return null;
  try {
    const o = JSON.parse(json);
    if (!Array.isArray(o?.pros) || !Array.isArray(o?.cons)) return null;
    return {
      pros: o.pros.slice(0, 5).map(String),
      cons: o.cons.slice(0, 5).map(String),
      bestFor: String(o.bestFor ?? ""),
      source: o.source === "ai" ? "ai" : "auto",
    };
  } catch {
    return null;
  }
}

/** Heuristic insight from catalog data — no AI needed. */
export function deriveInsight(p: Product): ProductInsight {
  const pros: string[] = [];
  const cons: string[] = [];
  const tagText = `${p.tags.join(" ")} ${p.shortDescription}`.toLowerCase();

  if (/sni/.test(tagText)) pros.push("Bersertifikat SNI — aman & sesuai standar.");
  if (p.rating >= 4.5) pros.push(`Rating tinggi (${p.rating.toFixed(1)}/5) dari pembeli.`);
  if (p.offers.length > 1) pros.push("Tersedia di beberapa marketplace — mudah banding harga.");
  if (p.brand) pros.push(`Merek ${p.brand} yang dikenal di pasaran.`);
  if (p.specs.length >= 3) pros.push("Spesifikasi lengkap & jelas.");

  const prices = p.offers.filter((o) => o.inStock !== false).map((o) => o.price);
  const low = prices.length ? Math.min(...prices) : 0;
  const high = prices.length ? Math.max(...prices) : 0;
  if (high > low && low > 0 && (high - low) / low > 0.1) {
    cons.push("Harga antar-toko cukup beragam — bandingkan dulu sebelum beli.");
  }
  if (p.reviewCount < 10) cons.push("Ulasan masih sedikit — pertimbangkan reputasi penjual.");
  if (!/sni/.test(tagText)) cons.push("Pastikan keaslian & standar keamanan saat membeli.");
  if (cons.length === 0) cons.push("Periksa kompatibilitas dengan instalasi Anda.");

  // Category-driven "best for"
  const bestForByCat: Record<string, string> = {
    "mcb-proteksi": "Rumah/bangunan yang butuh proteksi arus & pembagian jalur listrik.",
    kabel: "Instalasi titik stopkontak, penerangan, dan jalur AC.",
    "saklar-stopkontak": "Pemasangan titik saklar & stopkontak rumah.",
    "lampu-led": "Penerangan hemat energi untuk hunian.",
    "panel-surya": "Pengguna yang ingin listrik mandiri/off-grid.",
    grounding: "Pengamanan instalasi dari kebocoran arus & petir (syarat SLO).",
    "alat-ukur": "Teknisi yang butuh pengukuran & pengujian instalasi.",
    mccb: "Panel utama berdaya besar (industri/komersial).",
  };
  const bestFor =
    bestForByCat[p.category] ?? "Kebutuhan kelistrikan rumah & instalasi umum.";

  return { pros: pros.slice(0, 5), cons: cons.slice(0, 3), bestFor, source: "auto" };
}

/** Insight for display: stored AI/auto JSON if present, else derived on the fly. */
export function insightFor(p: Product): ProductInsight {
  return parseInsight(p.aiInsight) ?? deriveInsight(p);
}

/** Generate richer insight via Claude. Falls back to the heuristic without a key. */
export async function generateInsightAI(p: Product): Promise<ProductInsight> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return deriveInsight(p);
  try {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey });
    const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";
    const specs = p.specs.map((s) => `${s.label}: ${s.value}`).join("; ");
    const resp = await client.messages.create({
      model,
      max_tokens: 600,
      system:
        "Anda reviewer produk kelistrikan Indonesia. Balas HANYA JSON valid: " +
        `{"pros":["..."],"cons":["..."],"bestFor":"..."}. Bahasa Indonesia, ringkas, jujur, ` +
        "maksimal 4 pros & 3 cons. Jangan mengarang spesifikasi.",
      messages: [
        {
          role: "user",
          content: `Produk: ${p.name} (${p.brand}). Kategori: ${p.category}. ${p.shortDescription}. Spesifikasi: ${specs}.`,
        },
      ],
    });
    const text = resp.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) return deriveInsight(p);
    const o = JSON.parse(text.slice(start, end + 1));
    return {
      pros: (Array.isArray(o.pros) ? o.pros : []).slice(0, 4).map(String),
      cons: (Array.isArray(o.cons) ? o.cons : []).slice(0, 3).map(String),
      bestFor: String(o.bestFor ?? deriveInsight(p).bestFor),
      source: "ai",
    };
  } catch {
    return deriveInsight(p);
  }
}
