"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { priceSummary } from "@/data/products";
import { formatRupiah } from "@/lib/utils";
import { Icon } from "@/components/icon";
import type { Product } from "@/types";

interface Msg {
  role: "user" | "assistant";
  content: string;
  recommendations?: string[];
}

const suggestions = [
  "Kabel untuk AC 1 PK ukuran berapa?",
  "Rekomendasi MCB untuk rumah 1300 VA",
  "Mau pasang panel surya untuk lampu taman",
  "Lampu LED hemat energi yang bagus",
];

function formatInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function MessageText({ content }: { content: string }) {
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {content.split("\n").map((line, i) => {
        const t = line.trim();
        if (!t) return null;
        if (/^[-*]\s+/.test(t)) {
          return (
            <div key={i} className="flex gap-2">
              <span className="text-primary">•</span>
              <span>{formatInline(t.replace(/^[-*]\s+/, ""))}</span>
            </div>
          );
        }
        return <p key={i}>{formatInline(t)}</p>;
      })}
    </div>
  );
}

function RecCard({ product }: { product?: Product }) {
  if (!product) return null;
  const s = priceSummary(product);
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="flex items-center gap-3 rounded-lg border border-border bg-background p-2.5 transition-colors hover:border-primary/40"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
        <Icon name={product.icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{product.name}</span>
        <span className="block text-xs text-muted-foreground">
          Mulai {formatRupiah(s.lowest)} · {product.offers.length} marketplace
        </span>
      </span>
    </Link>
  );
}

export function Chat({ products }: { products: Product[] }) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply ?? "Maaf, terjadi kesalahan.", recommendations: data.recommendations },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Maaf, koneksi bermasalah. Silakan coba lagi." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[70vh] min-h-[520px] flex-col overflow-hidden rounded-2xl border border-border bg-card/40">
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
        {/* Greeting */}
        <div className="flex gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <Bot className="h-4 w-4" />
          </span>
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-card p-3.5 shadow-sm">
            <MessageText content={"Halo! Saya **Asisten Listrik** Gerai Kelistrikan. Ceritakan kebutuhan Anda — saya bantu pilih produk yang tepat dan banding harganya."} />
          </div>
        </div>

        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                m.role === "user" ? "bg-secondary" : "bg-primary text-primary-foreground"
              }`}
            >
              {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </span>
            <div
              className={`max-w-[85%] rounded-2xl p-3.5 shadow-sm ${
                m.role === "user"
                  ? "rounded-tr-sm bg-primary text-primary-foreground"
                  : "rounded-tl-sm bg-card"
              }`}
            >
              <MessageText content={m.content} />
              {m.recommendations && m.recommendations.length > 0 && (
                <div className="mt-3 space-y-2">
                  {m.recommendations.map((slug) => (
                    <RecCard key={slug} product={bySlug.get(slug)} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <Bot className="h-4 w-4" />
            </span>
            <div className="rounded-2xl rounded-tl-sm bg-card p-4 shadow-sm">
              <span className="flex gap-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" />
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Suggestions (only before first message) */}
      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/40 hover:bg-secondary"
            >
              <Sparkles className="h-3 w-3 text-primary" /> {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 border-t border-border p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanya kebutuhan listrik Anda…"
          className="h-11 flex-1 rounded-xl border border-border bg-background px-4 outline-none transition-colors focus:border-primary"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          aria-label="Kirim"
        >
          <Send className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
}
