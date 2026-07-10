import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { priceSummary } from "@/data/products";
import { getProducts } from "@/lib/repo";
import { formatRupiah } from "@/lib/utils";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import type { Product } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatResponse {
  reply: string;
  recommendations: string[];
  mode: "ai" | "fallback";
}

function buildSystemPrompt(products: Product[]): string {
  const catalogContext = products
    .map((p) => {
      const s = priceSummary(p);
      return `- slug:${p.slug} | ${p.name} (${p.brand}) | kategori:${p.category} | ${formatRupiah(
        s.lowest,
      )}–${formatRupiah(s.highest)} | ${p.shortDescription}`;
    })
    .join("\n");

  return `Anda adalah "Asisten Listrik", asisten AI ahli kelistrikan dari Gerai Kelistrikan (marketplace afiliasi produk listrik Indonesia).

Tugas Anda:
- Membantu pengguna (pemilik rumah, teknisi, kontraktor) memilih produk listrik yang tepat.
- Memberi saran keamanan instalasi listrik yang benar dan sesuai PUIL.
- Merekomendasikan produk HANYA dari katalog di bawah, menggunakan slug-nya.
- Menyarankan kalkulator yang relevan (kabel, MCB, panel surya, beban listrik) bila membantu.

Aturan:
- Selalu jawab dalam Bahasa Indonesia yang ramah dan ringkas.
- Jika menyangkut keselamatan, ingatkan untuk berkonsultasi dengan teknisi bersertifikat.
- JANGAN mengarang produk. Gunakan hanya slug yang ada di katalog.

KATALOG PRODUK:
${catalogContext}

Format keluaran: balas HANYA dengan JSON valid (tanpa teks lain) berbentuk:
{"reply": "<jawaban dalam markdown Bahasa Indonesia>", "recommendations": ["<slug>", ...]}
Maksimal 4 slug pada recommendations. Jika tidak ada produk relevan, gunakan array kosong.`;
}

function recommendByKeyword(query: string, products: Product[]): string[] {
  const q = query.toLowerCase();
  const words = q.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  return products
    .map((p) => {
      const hay = `${p.name} ${p.brand} ${p.category} ${p.tags.join(" ")} ${p.shortDescription}`.toLowerCase();
      let score = 0;
      for (const w of words) if (hay.includes(w)) score += 1;
      return { slug: p.slug, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.slug);
}

function fallbackResponse(messages: ChatMessage[], products: Product[]): ChatResponse {
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const recs = recommendByKeyword(lastUser, products);
  const reply = recs.length
    ? "Berikut beberapa produk dari katalog kami yang mungkin sesuai dengan kebutuhan Anda. Klik untuk membandingkan harga antar-marketplace. Untuk perhitungan teknis, coba juga **kalkulator** kami (kabel, MCB, panel surya)."
    : "Saya bisa membantu memilih produk listrik (MCB, kabel, saklar, panel surya, lampu LED, alat ukur, stabilizer) dan menghitung kebutuhan instalasi. Coba sebutkan kebutuhan Anda, misalnya: *\"kabel untuk AC 1 PK\"* atau *\"MCB untuk daya 1300VA\"*.";
  return { reply, recommendations: recs, mode: "fallback" };
}

function safeParse(text: string): { reply: string; recommendations: string[] } | null {
  try {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) return null;
    const obj = JSON.parse(text.slice(start, end + 1));
    if (typeof obj.reply !== "string") return null;
    const recs = Array.isArray(obj.recommendations)
      ? obj.recommendations.filter((s: unknown): s is string => typeof s === "string")
      : [];
    return { reply: obj.reply, recommendations: recs };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  let messages: ChatMessage[] = [];
  try {
    const body = await req.json();
    messages = Array.isArray(body?.messages) ? body.messages : [];
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const rl = await checkRateLimit(`chat:${clientIp(req)}`, 20, 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { reply: "Terlalu banyak permintaan. Coba lagi sebentar.", recommendations: [], mode: "fallback" },
      { status: 429 },
    );
  }

  const products = await getProducts();
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(fallbackResponse(messages, products));
  }

  try {
    const client = new Anthropic({ apiKey });
    const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";
    const resp = await client.messages.create({
      model,
      max_tokens: 1024,
      system: buildSystemPrompt(products),
      messages: messages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({ role: m.role, content: m.content })),
    });
    const text = resp.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const parsed = safeParse(text);
    if (!parsed) {
      return NextResponse.json({ reply: text || "Maaf, terjadi kesalahan.", recommendations: [], mode: "ai" });
    }
    const valid = parsed.recommendations.filter((s) => products.some((p) => p.slug === s)).slice(0, 4);
    return NextResponse.json({ reply: parsed.reply, recommendations: valid, mode: "ai" });
  } catch (e) {
    const { captureException } = await import("@/lib/monitoring");
    await captureException(e, { route: "/api/chat" });
    return NextResponse.json(fallbackResponse(messages, products));
  }
}
