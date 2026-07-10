"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Plus, ShoppingCart, Sparkles, Store, Wand2 } from "lucide-react";
import { buildProject, lowestPrice, type ProjectResult } from "@/lib/project-builder";
import type { Product } from "@/types";
import { useStore } from "@/lib/store";
import { storeTrackedHref } from "@/lib/affiliate";
import { marketplaceList } from "@/config/site";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, NumberInput, SelectInput, num } from "@/components/calculators/calc-ui";

const PLN_OPTIONS = [450, 900, 1300, 2200, 3500, 4400, 5500, 7700, 11000];

export function ProjectBuilder({ products }: { products: Product[] }) {
  const [va, setVa] = useState("2200");
  const [acCount, setAcCount] = useState("1");
  const [pompaCount, setPompaCount] = useState("1");
  const [lampuCount, setLampuCount] = useState("6");
  const [stopkontakCount, setStopkontakCount] = useState("4");
  const [rumahBaru, setRumahBaru] = useState(true);
  const [result, setResult] = useState<ProjectResult | null>(null);

  const addToList = useStore((s) => s.addToShoppingList);

  function submit() {
    setResult(
      buildProject(
        {
          va: num(va, 2200),
          acCount: num(acCount),
          pompaCount: num(pompaCount),
          lampuCount: num(lampuCount),
          stopkontakCount: num(stopkontakCount),
          rumahBaru,
        },
        products,
      ),
    );
  }

  function addAll() {
    result?.lines.forEach((l) => l.product && addToList(l.product.id, l.qty));
  }

  return (
    <div className="space-y-8">
      {/* Inputs */}
      <div className="rounded-2xl border border-border bg-card/50 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Daya listrik PLN (VA)">
            <SelectInput value={va} onChange={(e) => setVa(e.target.value)}>
              {PLN_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v.toLocaleString("id-ID")} VA
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Jumlah unit AC">
            <NumberInput value={acCount} min="0" onChange={(e) => setAcCount(e.target.value)} />
          </Field>
          <Field label="Jumlah pompa air">
            <NumberInput value={pompaCount} min="0" onChange={(e) => setPompaCount(e.target.value)} />
          </Field>
          <Field label="Jumlah titik lampu">
            <NumberInput value={lampuCount} min="0" onChange={(e) => setLampuCount(e.target.value)} />
          </Field>
          <Field label="Jumlah stopkontak">
            <NumberInput
              value={stopkontakCount}
              min="0"
              onChange={(e) => setStopkontakCount(e.target.value)}
            />
          </Field>
          <Field label="Tipe kebutuhan">
            <SelectInput
              value={rumahBaru ? "baru" : "tambah"}
              onChange={(e) => setRumahBaru(e.target.value === "baru")}
            >
              <option value="baru">Instalasi rumah baru</option>
              <option value="tambah">Tambah/perbaikan</option>
            </SelectInput>
          </Field>
        </div>
        <Button onClick={submit} size="lg" className="mt-5">
          <Wand2 className="h-4 w-4" /> Susun Daftar Belanja Proyek
        </Button>
      </div>

      {result && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="h-5 w-5 text-primary" /> Ringkasan Proteksi Utama
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <Stat label="Arus estimasi" value={`≈ ${Math.round(result.current)} A`} />
              <Stat label="MCB utama" value={result.mainMcb ? `${result.mainMcb} A` : "—"} />
              <Stat label="Kabel utama" value={result.cableMm ? `${result.cableMm} mm²` : "—"} />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Estimasi mengikuti konvensi PLN. Untuk pekerjaan nyata, konsultasikan dengan teknisi
              bersertifikat & ikuti standar SNI/PUIL.
            </p>
          </div>

          {/* Bill of materials */}
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <ShoppingCart className="h-5 w-5 text-primary" /> Daftar Belanja ({result.lines.length}{" "}
                item)
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">
                  Estimasi total:{" "}
                  <span className="font-bold text-foreground">{formatRupiah(result.estTotal)}</span>
                </span>
                <Button onClick={addAll} variant="secondary" size="sm">
                  <Plus className="h-4 w-4" /> Tambah semua
                </Button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border">
              {result.lines.map((l, i) => (
                <div
                  key={`${l.role}-${i}`}
                  className="flex flex-wrap items-center gap-3 border-b border-border p-4 last:border-0 sm:flex-nowrap"
                >
                  <div className="grid h-9 min-w-9 shrink-0 place-items-center rounded-lg bg-secondary px-2 text-sm font-bold">
                    {l.qty}
                    <span className="sr-only">{l.unit}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {l.role} <span className="text-xs font-normal text-muted-foreground">× {l.qty} {l.unit}</span>
                    </p>
                    <p className="flex items-start gap-1 text-xs text-muted-foreground">
                      <Check className="mt-0.5 h-3 w-3 shrink-0 text-success" /> {l.reason}
                    </p>
                  </div>
                  {l.product ? (
                    <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
                      <Link
                        href={`/produk/${l.product.slug}`}
                        className="min-w-0 text-right text-sm hover:underline"
                      >
                        <span className="line-clamp-1">{l.product.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatRupiah(lowestPrice(l.product))}
                        </span>
                      </Link>
                      <button
                        onClick={() => addToList(l.product!.id, l.qty)}
                        aria-label={`Tambah ${l.role} ke daftar belanja`}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border hover:bg-secondary"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Belum ada di katalog</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Affiliate: one-store checkout for the whole project */}
          <div className="rounded-2xl border border-border bg-card/50 p-5">
            <h2 className="flex items-center gap-2 font-bold">
              <Store className="h-5 w-5 text-primary" /> Belanja Paket Ini dalam Satu Toko
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Checkout seluruh item proyek di <strong>satu toko</strong> agar lebih praktis. Pilih
              marketplace favorit Anda:
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {marketplaceList.map((m) => (
                <a
                  key={m.id}
                  href={storeTrackedHref(m.id, "proyek")}
                  target="_blank"
                  rel="sponsored nofollow noopener"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-semibold ${m.borderClass} ${m.textClass} hover:bg-secondary`}
                >
                  {m.name} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/wishlist#daftar-belanja"
                className="text-sm font-medium text-primary hover:underline"
              >
                Lihat Daftar Belanja lengkap →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-lg font-extrabold">{value}</p>
    </div>
  );
}
