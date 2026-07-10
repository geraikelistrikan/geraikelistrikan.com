"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { Captcha } from "@/components/security/captcha";
import { services } from "@/config/services";

type Status = "idle" | "loading" | "ok" | "err";

const inputCls =
  "h-11 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary";
const labelCls = "mb-1 block text-sm font-medium";

export function TechnicianRegisterForm() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    city: "",
    province: "",
    email: "",
    experience: "",
    bio: "",
    website: "", // honeypot
  });
  const [selected, setSelected] = useState<string[]>([]);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [msg, setMsg] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const toggle = (slug: string) =>
    setSelected((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const r = await fetch("/api/technician-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, services: selected, token }),
      });
      const d = await r.json();
      if (d.ok) setStatus("ok");
      else {
        setStatus("err");
        setMsg(d.error || "Gagal mendaftar.");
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
        <p className="mt-3 font-semibold">Pendaftaran terkirim!</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Data Anda kami tinjau dulu. Setelah disetujui admin, kontak Anda tampil di direktori
          teknisi sesuai layanan yang dipilih.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-border bg-card/50 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Nama / Usaha *</label>
          <input required value={form.name} onChange={set("name")} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>No. WhatsApp *</label>
          <input
            required
            value={form.phone}
            onChange={set("phone")}
            placeholder="08xxxxxxxxxx"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Kota *</label>
          <input required value={form.city} onChange={set("city")} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Provinsi</label>
          <input value={form.province} onChange={set("province")} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Email (opsional)</label>
          <input type="email" value={form.email} onChange={set("email")} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Pengalaman (tahun)</label>
          <input
            type="number"
            min={0}
            max={60}
            value={form.experience}
            onChange={set("experience")}
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>Tentang Anda (opsional)</label>
        <textarea
          value={form.bio}
          onChange={set("bio")}
          rows={3}
          placeholder="Keahlian, area layanan, sertifikasi (mis. SKTTK), dll."
          className={`${inputCls} h-auto py-2`}
        />
      </div>

      <div>
        <label className={labelCls}>Layanan yang Anda tawarkan * (pilih satu atau lebih)</label>
        <div className="grid gap-2 sm:grid-cols-2">
          {services.map((s) => (
            <label
              key={s.slug}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                selected.includes(s.slug) ? "border-primary bg-primary/5" : "border-border"
              }`}
            >
              <input
                type="checkbox"
                checked={selected.includes(s.slug)}
                onChange={() => toggle(s.slug)}
                className="h-4 w-4"
              />
              {s.label}
            </label>
          ))}
        </div>
      </div>

      {/* honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={form.website}
        onChange={set("website")}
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
        <Send className="h-4 w-4" /> {status === "loading" ? "Mengirim…" : "Daftar Teknisi"}
      </button>
      <p className="text-xs text-muted-foreground">
        Dengan mendaftar, Anda setuju nomor WhatsApp ditampilkan publik di direktori teknisi.
      </p>
    </form>
  );
}
