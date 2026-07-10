"use client";

import { useState } from "react";
import { Captcha } from "@/components/security/captcha";

type Status = "idle" | "loading" | "ok" | "err";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const r = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token }),
      });
      const d = await r.json();
      if (d.ok) {
        setStatus("ok");
        setMsg("Terima kasih! Anda berlangganan.");
      } else {
        setStatus("err");
        setMsg(d.error || "Gagal berlangganan.");
      }
    } catch {
      setStatus("err");
      setMsg("Koneksi bermasalah.");
    }
  }

  if (status === "ok") return <p className="text-sm text-success">✓ {msg}</p>;

  return (
    <div>
      <form onSubmit={submit} className="flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email@anda.com"
          className="h-9 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
        />
        <Captcha onToken={setToken} />
        <button
          type="submit"
          disabled={status === "loading"}
          className="h-9 shrink-0 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {status === "loading" ? "…" : "Langganan"}
        </button>
      </form>
      {status === "err" && <p className="mt-1 text-xs text-destructive">{msg}</p>}
    </div>
  );
}
