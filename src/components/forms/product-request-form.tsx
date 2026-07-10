"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { Captcha } from "@/components/security/captcha";

type Status = "idle" | "loading" | "ok" | "err";

const inputCls =
  "h-11 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary";
const labelCls = "mb-1 block text-sm font-medium";

export function ProductRequestForm() {
  const [productName, setProductName] = useState("");
  const [brand, setBrand] = useState("");
  const [note, setNote] = useState("");
  const [contact, setContact] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const r = await fetch("/api/product-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, brand, note, contact, website, token }),
      });
      const d = await r.json();
      if (d.ok) setStatus("ok");
      else {
        setStatus("err");
        setMsg(d.error || "Gagal mengirim permintaan.");
      }
    } catch {
      setStatus("err");
      setMsg("Koneksi bermasalah.");
    }
  }

  if (status === "ok") {
    return (
      <div className="rounded-2xl border border-success/30 bg-success/5 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
        <p className="mt-3 font-semibold">Permintaan terkirim — terima kasih!</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Kami catat dan pertimbangkan untuk ditambahkan ke katalog.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-border bg-card/50 p-5 sm:p-6">
      <div>
        <label className={labelCls}>Nama produk *</label>
        <input
          required
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          placeholder="mis. MCCB 250A Schneider"
          className={inputCls}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Merk (opsional)</label>
          <input value={brand} onChange={(e) => setBrand(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Kontak Anda (opsional)</label>
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="email / no. WhatsApp"
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>Keterangan (opsional)</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="Spesifikasi, jumlah, atau detail lain"
          className={`${inputCls} h-auto py-2`}
        />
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
      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
      >
        <Send className="h-4 w-4" /> {status === "loading" ? "Mengirim…" : "Kirim Permintaan"}
      </button>
    </form>
  );
}
