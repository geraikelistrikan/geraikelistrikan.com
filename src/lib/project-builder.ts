/* ---------------------------------------------------------------------------
   Project Builder — turns a household/installation profile into a quantified
   bill of materials (BOM) resolved against the LIVE catalog, plus main-line
   protection sizing. Pure logic; the catalog is passed in so it never goes
   stale (the old finder hardcoded slugs that drifted out of sync).
   --------------------------------------------------------------------------- */

import { lineCurrent, mcbSizing, cableSize } from "@/lib/calculators";
import type { Product } from "@/types";

export interface ProjectInput {
  va: number;
  acCount: number;
  pompaCount: number;
  lampuCount: number;
  stopkontakCount: number;
  rumahBaru: boolean;
}

export interface ProjectLine {
  role: string;
  qty: number;
  unit: string;
  reason: string;
  /** Resolved catalog product (cheapest match in its category), if any. */
  product?: Product;
}

export interface ProjectResult {
  current: number;
  mainMcb: number | null;
  cableMm: number | null;
  lines: ProjectLine[];
  /** Estimated total (cheapest in-stock offer × qty) over resolvable lines. */
  estTotal: number;
}

/** Lowest in-stock price for a product (falls back to any offer). */
export function lowestPrice(p: Product): number {
  const inStock = p.offers.filter((o) => o.inStock !== false).map((o) => o.price);
  const pool = inStock.length ? inStock : p.offers.map((o) => o.price);
  return pool.length ? Math.min(...pool) : 0;
}

/** Pick the cheapest product in a category, optionally filtered by name/tag. */
function pick(
  products: Product[],
  category: string,
  opts?: { match?: RegExp; avoid?: RegExp },
): Product | undefined {
  const inCat = products.filter((p) => p.category === category);
  let pool = inCat;
  if (opts?.match) {
    const m = pool.filter((p) => opts.match!.test(`${p.name} ${p.tags.join(" ")}`.toLowerCase()));
    if (m.length) pool = m;
  }
  if (opts?.avoid) {
    const a = pool.filter((p) => !opts.avoid!.test(`${p.name} ${p.tags.join(" ")}`.toLowerCase()));
    if (a.length) pool = a;
  }
  if (pool.length === 0) pool = inCat;
  return [...pool].sort((x, y) => lowestPrice(x) - lowestPrice(y))[0];
}

export function buildProject(input: ProjectInput, products: Product[]): ProjectResult {
  const va = Math.max(0, input.va);
  const acCount = Math.max(0, Math.round(input.acCount));
  const pompaCount = Math.max(0, Math.round(input.pompaCount));
  const lampuCount = Math.max(0, Math.round(input.lampuCount));
  const stopkontakCount = Math.max(0, Math.round(input.stopkontakCount));

  const current = lineCurrent(va, "va", 220, 1);
  const mainMcb = mcbSizing(va, "va", 220, 1).recommended;
  const cableMm = cableSize(va, "va", 220, 1).recommended?.size ?? null;

  const lines: ProjectLine[] = [];
  const add = (role: string, qty: number, unit: string, reason: string, product?: Product) => {
    if (qty > 0) lines.push({ role, qty, unit, reason, product });
  };

  // ── Proteksi utama ──
  add(
    "RCBO / ELCB (anti-setrum)",
    1,
    "unit",
    "Proteksi kebocoran arus 30mA — wajib demi keamanan dari sengatan listrik.",
    pick(products, "mcb-proteksi", { match: /rcbo|elcb/ }),
  );
  add("Box panel MCB", 1, "unit", "Tempat menata MCB grup dengan rapi & aman.", pick(products, "panel-box"));
  add(
    `MCB utama${mainMcb ? ` ${mainMcb}A` : ""}`,
    1,
    "unit",
    `Breaker utama sesuai daya ${va} VA (arus ≈ ${Math.round(current)}A).`,
    pick(products, "mcb-proteksi", { match: /mcb/, avoid: /rcbo|elcb/ }),
  );

  const circuits = 1 + 1 + (acCount > 0 ? 1 : 0) + (pompaCount > 0 ? 1 : 0); // lampu, stopkontak, AC, pompa
  const groups = Math.min(4, Math.max(2, circuits));
  add(
    "MCB grup",
    groups,
    "unit",
    "MCB pembagi jalur (penerangan, stopkontak, AC, pompa) agar gangguan tidak memadamkan seluruh rumah.",
    pick(products, "mcb-proteksi", { match: /mcb/, avoid: /rcbo|elcb/ }),
  );

  // ── Kabel ──
  const points = lampuCount + stopkontakCount + acCount * 2 + pompaCount * 2;
  const cableRolls = Math.max(1, Math.ceil(points / 12));
  add(
    `Kabel NYM ${cableMm ? `${cableMm}mm²` : "2.5mm²"}`,
    cableRolls,
    "roll",
    "Kabel instalasi untuk jalur stopkontak, AC, dan penerangan.",
    pick(products, "kabel", { match: /nym/ }),
  );

  // ── Penerangan ──
  add("Lampu LED", lampuCount, "unit", "Penerangan hemat energi untuk tiap titik lampu.", pick(products, "lampu-led"));
  const saklar = Math.max(input.rumahBaru ? 1 : 0, Math.ceil(lampuCount / 2));
  add(
    "Saklar",
    saklar,
    "unit",
    "Saklar untuk menyalakan titik penerangan.",
    pick(products, "saklar-stopkontak", { match: /saklar/ }),
  );

  // ── Stopkontak ──
  add(
    "Stopkontak + arde",
    stopkontakCount,
    "unit",
    "Stopkontak ber-grounding untuk peralatan rumah.",
    pick(products, "saklar-stopkontak", { match: /stopkontak/ }),
  );
  add(
    "Stopkontak khusus AC",
    acCount,
    "unit",
    `Stopkontak berarde khusus untuk ${acCount} unit AC.`,
    pick(products, "saklar-stopkontak", { match: /stopkontak/ }),
  );

  // ── Grounding ──
  add(
    "Grounding rod (arde)",
    1,
    "unit",
    "Pembumian instalasi untuk keamanan dari kebocoran arus & petir.",
    pick(products, "grounding", { match: /rod|batang|tembaga/ }),
  );

  // ── Daya besar → MCCB ──
  if (va >= 3500) {
    add(
      "MCCB (breaker daya besar)",
      1,
      "unit",
      "Daya besar — MCCB direkomendasikan sebagai breaker utama panel.",
      pick(products, "mccb"),
    );
  }

  const estTotal = lines.reduce((sum, l) => sum + (l.product ? lowestPrice(l.product) * l.qty : 0), 0);
  return { current, mainMcb, cableMm, lines, estTotal };
}
