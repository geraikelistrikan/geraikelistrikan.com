"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { Captcha } from "@/components/security/captcha";

type Status = "idle" | "loading" | "ok" | "err";

export function PriceAlertForm({ slug }: { slug: string }) {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const r = await fetch("/api/price-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, slug, token }),
      });
      const d = await r.json();
      if (d.ok) {
        setStatus("ok");
        setMsg("Siap! Kami akan email Anda saat harga turun.");
      } else {
        setStatus("err");
        setMsg(d.error || "Gagal mendaftar alert.");
      }
    } catch {
      setStatus("err");
      setMsg("Koneksi bermasalah.");
    }
  }

  if (status === "ok") return <p className="mt-3 text-sm text-success">✓ {msg}</p>;

  return (
    <form onSubmit={submit} className="mt-3">
      <label className="flex items-center gap-1.5 text-sm font-medium">
        <Bell className="h-4 w-4 text-primary" /> Beri tahu saya saat harga turun
      </label>
      <div className="mt-2 flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email@anda.com"
          className="h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="h-10 shrink-0 rounded-lg border border-border px-4 text-sm font-semibold hover:bg-secondary disabled:opacity-50"
        >
          {status === "loading" ? "…" : "Pantau"}
        </button>
      </div>
      <Captcha onToken={setToken} />
      {status === "err" && <p className="mt-1 text-xs text-destructive">{msg}</p>}
    </form>
  );
}
