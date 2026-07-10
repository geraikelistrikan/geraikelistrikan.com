import type { Category } from "@/types";

export const categories: Category[] = [
  {
    slug: "mcb-proteksi",
    name: "MCB & Proteksi",
    description: "MCB, ELCB, RCBO, dan pengaman arus untuk instalasi aman.",
    icon: "ShieldCheck",
    gradient: "from-blue-500/15 to-blue-500/0",
  },
  {
    slug: "kabel",
    name: "Kabel & Konduktor",
    description: "Kabel NYM, NYA, NYY berbagai ukuran SNI.",
    icon: "Cable",
    gradient: "from-amber-500/15 to-amber-500/0",
  },
  {
    slug: "saklar-stopkontak",
    name: "Saklar & Stopkontak",
    description: "Saklar, stopkontak, dan fitting merk terpercaya.",
    icon: "ToggleRight",
    gradient: "from-emerald-500/15 to-emerald-500/0",
  },
  {
    slug: "panel-surya",
    name: "Panel Surya & Solar",
    description: "Panel surya, SCC MPPT, inverter, dan baterai.",
    icon: "Sun",
    gradient: "from-yellow-500/15 to-orange-500/0",
  },
  {
    slug: "lampu-led",
    name: "Lampu & LED",
    description: "Bohlam LED, downlight, dan lampu hemat energi.",
    icon: "Lightbulb",
    gradient: "from-sky-500/15 to-sky-500/0",
  },
  {
    slug: "panel-box",
    name: "Panel & Box Listrik",
    description: "Box MCB, panel distribusi, dan aksesori instalasi.",
    icon: "Package",
    gradient: "from-violet-500/15 to-violet-500/0",
  },
  {
    slug: "alat-ukur",
    name: "Alat Ukur & Tester",
    description: "Multimeter, tang ampere, dan test pen digital.",
    icon: "Gauge",
    gradient: "from-rose-500/15 to-rose-500/0",
  },
  {
    slug: "stabilizer-ups",
    name: "Stabilizer & UPS",
    description: "Stabilizer tegangan dan UPS untuk perangkat sensitif.",
    icon: "BatteryCharging",
    gradient: "from-cyan-500/15 to-cyan-500/0",
  },
  {
    slug: "mccb",
    name: "MCCB & Breaker Industri",
    description: "MCCB & breaker arus besar untuk panel industri.",
    icon: "ShieldCheck",
    gradient: "from-indigo-500/15 to-indigo-500/0",
  },
  {
    slug: "kontaktor-relay",
    name: "Kontaktor & Relay",
    description: "Kontaktor, relay, dan thermal overload untuk kontrol motor.",
    icon: "Power",
    gradient: "from-fuchsia-500/15 to-fuchsia-500/0",
  },
  {
    slug: "grounding",
    name: "Grounding & Penyalur Petir",
    description: "Batang & kawat grounding, aksesori penyalur petir.",
    icon: "Anchor",
    gradient: "from-teal-500/15 to-teal-500/0",
  },
  {
    slug: "trafo",
    name: "Trafo & Power Supply",
    description: "Trafo step-up/down dan power supply industri.",
    icon: "Cpu",
    gradient: "from-orange-500/15 to-orange-500/0",
  },
  {
    slug: "lampu-industri",
    name: "Lampu Industri",
    description: "Lampu sorot, high bay, dan penerangan industri IP66.",
    icon: "Lightbulb",
    gradient: "from-lime-500/15 to-lime-500/0",
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
