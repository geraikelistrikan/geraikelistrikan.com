/* ===========================================================================
   Electrical calculators — pure, testable functions + reference tables.
   Values follow common Indonesian practice (PUIL-aligned) and are meant as
   estimates; always confirm with a licensed electrician for real installs.
   =========================================================================== */

export interface CalculatorMeta {
  slug: string;
  title: string;
  short: string;
  description: string;
  icon: string;
}

export const calculators: CalculatorMeta[] = [
  {
    slug: "kw-ke-va",
    title: "Konversi kW ke VA",
    short: "Ubah daya nyata (kW) ke daya semu (VA/kVA).",
    description:
      "Hitung daya semu (VA/kVA) dari daya nyata (kW) berdasarkan faktor daya. Berguna untuk menentukan kapasitas genset, UPS, dan daya tersambung PLN.",
    icon: "Zap",
  },
  {
    slug: "va-ke-kw",
    title: "Konversi VA ke kW",
    short: "Ubah daya semu (VA) ke daya nyata (kW).",
    description:
      "Hitung daya nyata (kW) dari daya semu (VA) menggunakan faktor daya. Cocok untuk mengetahui daya efektif dari kapasitas VA suatu perangkat.",
    icon: "Zap",
  },
  {
    slug: "ukuran-kabel",
    title: "Kalkulator Ukuran Kabel",
    short: "Rekomendasi luas penampang kabel (mm²) dari beban.",
    description:
      "Tentukan ukuran kabel tembaga yang aman dari daya (VA atau Watt). Arus dihitung I = daya ÷ tegangan, lalu dicocokkan dengan KHA (kemampuan hantar arus).",
    icon: "Cable",
  },
  {
    slug: "sizing-mcb",
    title: "Kalkulator Sizing MCB",
    short: "Pilih rating MCB yang tepat untuk beban Anda.",
    description:
      "Hitung arus dari daya (VA seperti daya tersambung PLN, atau Watt) lalu rekomendasikan rating MCB standar. Contoh: 5500 VA → 25 A.",
    icon: "ShieldCheck",
  },
  {
    slug: "panel-surya",
    title: "Kalkulator Panel Surya",
    short: "Estimasi jumlah panel & baterai untuk kebutuhan harian.",
    description:
      "Hitung jumlah panel surya (Wp) dan kapasitas baterai dari konsumsi energi harian, jam matahari puncak, dan efisiensi sistem.",
    icon: "Sun",
  },
  {
    slug: "beban-listrik",
    title: "Kalkulator Beban Listrik",
    short: "Total daya, kWh, dan estimasi biaya bulanan.",
    description:
      "Jumlahkan semua peralatan listrik untuk mengetahui total daya, konsumsi energi harian/bulanan, estimasi biaya, dan daya tersambung yang disarankan.",
    icon: "Gauge",
  },
];

export function getCalculator(slug: string): CalculatorMeta | undefined {
  return calculators.find((c) => c.slug === slug);
}

/* --------------------------------- kW <-> VA -------------------------------- */

/** Daya semu. S(VA) = P(W) / pf  →  returns { va, kva }. */
export function kwToVa(kw: number, powerFactor: number) {
  const pf = clampPf(powerFactor);
  const va = (kw * 1000) / pf;
  return { va, kva: va / 1000, powerFactor: pf };
}

/** Daya nyata. P(W) = S(VA) * pf  →  returns { watt, kw }. */
export function vaToKw(va: number, powerFactor: number) {
  const pf = clampPf(powerFactor);
  const watt = va * pf;
  return { watt, kw: watt / 1000, powerFactor: pf };
}

function clampPf(pf: number): number {
  if (!pf || pf <= 0) return 0.8;
  if (pf > 1) return 1;
  return pf;
}

/* ------------------------------- Current / power --------------------------- */

export type Phase = 1 | 3;

/** Arus (A) dari daya (W). 1φ: I = P/(V·pf); 3φ: I = P/(√3·V·pf). */
export function currentFromPower(watt: number, voltage: number, phase: Phase, pf = 0.8): number {
  if (voltage <= 0) return 0;
  const p = clampPf(pf);
  return phase === 3 ? watt / (Math.sqrt(3) * voltage * p) : watt / (voltage * p);
}

export type PowerUnit = "va" | "watt";

/**
 * Line current (A) from apparent power (VA) or real power (W).
 * 1φ: I = S/V ; 3φ: I = S/(√3·V). For watt input, S = W/pf first.
 * Example: 5500 VA, 220 V, 1φ → 25 A.
 */
export function lineCurrent(
  value: number,
  unit: PowerUnit,
  voltage: number,
  phase: Phase,
  pf = 0.85,
): number {
  if (voltage <= 0) return 0;
  const va = unit === "va" ? value : value / clampPf(pf);
  const denom = phase === 3 ? Math.sqrt(3) * voltage : voltage;
  return va / denom;
}

/* ------------------------------- Cable sizing ------------------------------ */

/** Copper cable ampacity (KHA) reference — conservative installed values (A). */
export const CABLE_TABLE: { size: number; ampacity: number }[] = [
  { size: 1.5, ampacity: 16 },
  { size: 2.5, ampacity: 25 },
  { size: 4, ampacity: 32 },
  { size: 6, ampacity: 44 },
  { size: 10, ampacity: 60 },
  { size: 16, ampacity: 80 },
  { size: 25, ampacity: 105 },
  { size: 35, ampacity: 130 },
  { size: 50, ampacity: 160 },
];

export interface CableResult {
  current: number;
  recommended: { size: number; ampacity: number } | null;
}

/**
 * Recommend the smallest cable whose KHA covers the line current — read directly
 * from CABLE_TABLE so the result always matches the reference table.
 * Example: 5500 VA → 25 A → 2.5 mm² (KHA 25 A).
 */
export function cableSize(
  value: number,
  unit: PowerUnit,
  voltage: number,
  phase: Phase,
  pf = 0.85,
): CableResult {
  const current = lineCurrent(value, unit, voltage, phase, pf);
  const recommended = CABLE_TABLE.find((c) => c.ampacity >= current) ?? null;
  return { current, recommended };
}

/* -------------------------------- MCB sizing ------------------------------- */

export const MCB_SIZES = [2, 4, 6, 10, 16, 20, 25, 32, 35, 40, 50, 63] as const;

export interface McbResult {
  current: number;
  recommended: number | null;
}

/** Nearest standard MCB to a current — matches PLN VA-based main sizing. */
function nearestStandard(current: number): number | null {
  if (current <= 0) return null;
  let best: number | null = null;
  let bestDiff = Infinity;
  for (const s of MCB_SIZES) {
    const d = Math.abs(s - current);
    if (d < bestDiff) {
      bestDiff = d;
      best = s;
    }
  }
  return best;
}

/**
 * Recommend an MCB rating.
 * - VA (daya tersambung PLN): MCB standar terdekat ke I = VA/V (mis. 5500 VA → 25 A).
 * - Watt (proteksi beban): MCB standar terkecil ≥ I.
 */
export function mcbSizing(
  value: number,
  unit: PowerUnit,
  voltage: number,
  phase: Phase,
  pf = 0.85,
): McbResult {
  const current = lineCurrent(value, unit, voltage, phase, pf);
  const recommended =
    unit === "va" ? nearestStandard(current) : (MCB_SIZES.find((s) => s >= current) ?? null);
  return { current, recommended };
}

/* ------------------------------- Solar sizing ------------------------------ */

export interface SolarInput {
  dailyKwh: number;
  peakSunHours: number; // Indonesia ≈ 4–5
  panelWp: number;
  systemEfficiency: number; // ≈ 0.7–0.8
  batteryVoltage: number; // 12 / 24 / 48
  autonomyDays: number;
  depthOfDischarge: number; // ≈ 0.5 lead-acid, 0.8 lithium
}

export interface SolarResult {
  totalWpNeeded: number;
  panelCount: number;
  batteryAh: number;
  dailyWh: number;
}

export function solarSizing(input: SolarInput): SolarResult {
  const eff = input.systemEfficiency > 0 ? input.systemEfficiency : 0.75;
  const psh = input.peakSunHours > 0 ? input.peakSunHours : 4.5;
  const dailyWh = input.dailyKwh * 1000;
  const totalWpNeeded = dailyWh / (psh * eff);
  const panelCount = input.panelWp > 0 ? Math.ceil(totalWpNeeded / input.panelWp) : 0;
  const dod = input.depthOfDischarge > 0 ? input.depthOfDischarge : 0.5;
  const batteryAh =
    input.batteryVoltage > 0
      ? (dailyWh * Math.max(input.autonomyDays, 1)) / (input.batteryVoltage * dod * eff)
      : 0;
  return {
    totalWpNeeded: Math.round(totalWpNeeded),
    panelCount,
    batteryAh: Math.round(batteryAh),
    dailyWh,
  };
}

/* ------------------------------ Load calculator ---------------------------- */

export interface Appliance {
  id: string;
  name: string;
  watt: number;
  qty: number;
  hoursPerDay: number;
}

export interface LoadResult {
  totalWatt: number;
  dailyKwh: number;
  monthlyKwh: number;
  monthlyCost: number;
  recommendedVa: number;
  recommendedMcb: number | null;
}

/** PLN connected-power tiers (VA) used to suggest a subscription. */
export const PLN_TIERS = [450, 900, 1300, 2200, 3500, 4400, 5500, 7700, 11000] as const;

export function loadCalc(appliances: Appliance[], tariffPerKwh: number, pf = 0.85): LoadResult {
  const totalWatt = appliances.reduce((sum, a) => sum + a.watt * a.qty, 0);
  const dailyWh = appliances.reduce((sum, a) => sum + a.watt * a.qty * a.hoursPerDay, 0);
  const dailyKwh = dailyWh / 1000;
  const monthlyKwh = dailyKwh * 30;
  const monthlyCost = monthlyKwh * tariffPerKwh;
  const va = totalWatt / clampPf(pf);
  const recommendedVa = PLN_TIERS.find((t) => t >= va) ?? PLN_TIERS[PLN_TIERS.length - 1];
  const current = currentFromPower(totalWatt, 220, 1, pf); // = va / 220
  const recommendedMcb = MCB_SIZES.find((s) => s >= current) ?? null;
  return {
    totalWatt,
    dailyKwh,
    monthlyKwh,
    monthlyCost,
    recommendedVa,
    recommendedMcb,
  };
}

/** Default PLN R-1 tariff (Rp/kWh) — adjustable in the UI. */
export const DEFAULT_TARIFF = 1444.7;
