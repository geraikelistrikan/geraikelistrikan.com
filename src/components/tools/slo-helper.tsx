"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import type { Product } from "@/types";
import { mcbSizing, cableSize } from "@/lib/calculators";
import { byCategory } from "@/lib/catalog-pick";
import { ProductCard } from "@/components/product/product-card";
import { Field, SelectInput } from "@/components/calculators/calc-ui";

const PLN_OPTIONS = [450, 900, 1300, 2200, 3500, 4400, 5500, 7700, 11000];

export function SloHelper({ products }: { products: Product[] }) {
  const [va, setVa] = useState("2200");
  const v = Number(va);

  const mcb = mcbSizing(v, "va", 220, 1).recommended;
  const cable = cableSize(v, "va", 220, 1).recommended?.size ?? null;

  // Items an SLO-compliant install (and its inspection) needs.
  const recommended = [
    ...byCategory(products, "grounding", { match: /rod|batang|tembaga/, limit: 1 }),
    ...byCategory(products, "mcb-proteksi", { match: /rcbo|elcb/, limit: 1 }),
    ...byCategory(products, "kabel", { match: /nym/, limit: 1 }),
    ...byCategory(products, "alat-ukur", { match: /megger|insulation/, limit: 1 }),
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card/50 p-5">
        <div className="max-w-xs">
          <Field label="Daya listrik PLN (VA)">
            <SelectInput value={va} onChange={(e) => setVa(e.target.value)}>
              {PLN_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o.toLocaleString("id-ID")} VA
                </option>
              ))}
            </SelectInput>
          </Field>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Req label="MCB utama" value={mcb ? `${mcb} A` : "—"} />
          <Req label="Kabel utama minimal" value={cable ? `${cable} mm²` : "—"} />
          <Req label="Grounding (arde)" value="Wajib < 5Ω" />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Untuk lolos SLO: instalasi harus ber-grounding baik, kabel ber-SNI sesuai KHA, proteksi
          (MCB/RCBO) tepat, dan tahanan isolasi diuji dengan <strong>megger</strong>. Hasil ini
          estimasi — SLO memerlukan <strong>NIDI</strong> dan diperiksa lembaga inspeksi teknik
          (Misalnya PT.PILAR/PPILN).
        </p>
      </div>

      <div>
        <h3 className="mb-3 flex items-center gap-2 font-bold">
          <ShieldCheck className="h-5 w-5 text-primary" /> Produk pendukung SLO
        </h3>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Req({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-lg font-extrabold">{value}</p>
    </div>
  );
}
