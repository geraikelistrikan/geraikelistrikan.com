"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Plus, Star, X } from "lucide-react";
import { priceSummary } from "@/data/products";
import type { Product } from "@/types";
import { marketplaces } from "@/config/site";
import { trackedHref } from "@/lib/affiliate";
import { formatRupiah } from "@/lib/utils";
import { ProductVisual } from "@/components/product/product-visual";
import { buttonVariants } from "@/components/ui/button";

const MAX = 4;

export function CompareTool({ products }: { products: Product[] }) {
  const [ids, setIds] = useState<string[]>(["mcb-schneider-domae-2a", "mcb-schneider-10a"]);

  const selected = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const available = products.filter((p) => !ids.includes(p.id));

  // Union of spec labels, preserving first-seen order.
  const specLabels: string[] = [];
  for (const p of selected) {
    for (const s of p.specs) if (!specLabels.includes(s.label)) specLabels.push(s.label);
  }

  function add(id: string) {
    if (id && ids.length < MAX && !ids.includes(id)) setIds([...ids, id]);
  }
  function remove(id: string) {
    setIds(ids.filter((x) => x !== id));
  }

  const col = "p-3 border-l border-border align-top min-w-[180px]";

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        {ids.length < MAX && available.length > 0 && (
          <div className="relative">
            <select
              value=""
              onChange={(e) => add(e.target.value)}
              className="h-10 rounded-lg border border-border bg-card pl-9 pr-8 text-sm outline-none focus:border-primary"
            >
              <option value="" disabled>
                Tambah produk untuk dibandingkan…
              </option>
              {available.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <Plus className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        )}
        <span className="text-sm text-muted-foreground">
          {selected.length} / {MAX} produk dipilih
        </span>
      </div>

      {selected.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground">
          Pilih produk di atas untuk mulai membandingkan.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 w-40 bg-card p-3 text-left font-semibold">
                  Produk
                </th>
                {selected.map((p) => (
                  <th key={p.id} className={`${col} bg-card text-left`}>
                    <div className="relative">
                      <button
                        onClick={() => remove(p.id)}
                        aria-label="Hapus"
                        className="absolute right-0 top-0 inline-flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <Link href={`/produk/${p.slug}`}>
                        <ProductVisual
                          icon={p.icon}
                          className="mb-2 h-20 w-20 rounded-lg"
                          iconClassName="h-9 w-9"
                        />
                        <span className="block pr-6 font-semibold leading-snug hover:text-primary">
                          {p.name}
                        </span>
                      </Link>
                      <span className="text-xs font-normal text-muted-foreground">{p.brand}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Harga Terendah">
                {selected.map((p) => (
                  <td key={p.id} className={col}>
                    <span className="font-bold text-primary">{formatRupiah(priceSummary(p).lowest)}</span>
                    <span className="block text-xs text-muted-foreground">
                      di {marketplaces[priceSummary(p).best.marketplace].name}
                    </span>
                  </td>
                ))}
              </Row>
              <Row label="Rating">
                {selected.map((p) => (
                  <td key={p.id} className={col}>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {p.rating}{" "}
                      <span className="text-xs text-muted-foreground">
                        ({p.reviewCount.toLocaleString("id-ID")})
                      </span>
                    </span>
                  </td>
                ))}
              </Row>
              <Row label="Marketplace">
                {selected.map((p) => (
                  <td key={p.id} className={col}>
                    {p.offers.length} marketplace
                  </td>
                ))}
              </Row>
              {specLabels.map((label) => (
                <Row key={label} label={label}>
                  {selected.map((p) => (
                    <td key={p.id} className={col}>
                      {p.specs.find((s) => s.label === label)?.value ?? (
                        <span className="text-muted-foreground">–</span>
                      )}
                    </td>
                  ))}
                </Row>
              ))}
              <tr>
                <td className="sticky left-0 z-10 bg-card p-3" />
                {selected.map((p) => {
                  const best = priceSummary(p).best;
                  return (
                    <td key={p.id} className={col}>
                      <a
                        href={trackedHref(best, p.id)}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        className={buttonVariants({ size: "sm", className: "w-full" })}
                      >
                        Beli <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-t border-border">
      <td className="sticky left-0 z-10 bg-card p-3 font-medium text-muted-foreground">{label}</td>
      {children}
    </tr>
  );
}
