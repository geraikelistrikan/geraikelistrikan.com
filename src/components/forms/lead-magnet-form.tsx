"use client";

import { useState } from "react";
import { Download, Mail } from "lucide-react";
import { Captcha } from "@/components/security/captcha";

type Status = "idle" | "loading" | "ok" | "err";

export function LeadMagnetForm() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [msg, setMsg] = useState("");
  const [download, setDownload] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const r = await fetch("/api/lead-magnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website, token }),
      });
      const d = await r.json();
      if (d.ok) {
        setStatus("ok");
        setDownload(d.download || "");
      } else {
        setStatus("err");
        setMsg(d.error || "Gagal memproses.");
      }
    } catch {
      setStatus("err");
      setMsg("Koneksi bermasalah.");
    }
  }

  if (status === "ok") {
    return (
      <div className="rounded-2xl border border-success/30 bg-success/5 p-6 text-center">
        <p className="font-semibold">Siap! Unduh panduan Anda 👇</p>
        <a
          href={download}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90"
        >
          <Download className="h-4 w-4" /> Unduh PDF Gratis
        </a>
        <p className="mt-3 text-xs text-muted-foreground">
          Tautan juga berlaku bila Anda membukanya kembali.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@anda.com"
            className="h-11 w-full rounded-lg border border-border bg-background pl-9 pr-3 outline-none focus:border-primary"
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          <Download className="h-4 w-4" /> {status === "loading" ? "…" : "Dapatkan PDF"}
        </button>
      </div>
      {/* honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />
      <Captcha onToken={setToken} />
      {status === "err" && <p className="text-sm text-destructive">{msg}</p>}
      <p className="text-xs text-muted-foreground">
        Dengan mengunduh, Anda berlangganan tips kelistrikan. Bisa berhenti kapan saja.
      </p>
    </form>
  );
}
