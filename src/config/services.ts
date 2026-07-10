/** Jasa/teknisi service categories. Slugs are stable (used in URLs + DB). */
export interface ServiceMeta {
  slug: string;
  label: string;
  /** Lucide icon name (rendered via <Icon />). */
  icon: string;
  description: string;
}

export const services: ServiceMeta[] = [
  {
    slug: "instalasi-rumah",
    label: "Instalasi Listrik Rumah",
    icon: "House",
    description: "Pasang/rapikan instalasi listrik rumah sesuai standar PUIL & aman.",
  },
  {
    slug: "pasang-baru-kwh",
    label: "Pasang Baru kWh Listrik",
    icon: "PlugZap",
    description: "Pendampingan pemasangan meteran/sambungan listrik PLN baru.",
  },
  {
    slug: "tambah-daya",
    label: "Tambah Daya kWh Listrik",
    icon: "Gauge",
    description: "Naikkan daya listrik PLN beserta penyesuaian instalasi.",
  },
  {
    slug: "home-charging",
    label: "Pemasangan Home Charging",
    icon: "BatteryCharging",
    description: "Instalasi home charging mobil/motor listrik (EV) yang aman.",
  },
  {
    slug: "grounding",
    label: "Pemasangan Grounding",
    icon: "Anchor",
    description: "Pembumian/arde instalasi untuk keamanan dari kebocoran arus & petir.",
  },
  {
    slug: "slo",
    label: "Pembuatan SLO",
    icon: "ShieldCheck",
    description: "Pendampingan Sertifikat Laik Operasi (SLO) & NIDI.",
  },
  {
    slug: "panel-surya",
    label: "Pemasangan Panel Surya",
    icon: "Sun",
    description: "Instalasi PLTS atap/off-grid: panel, inverter, baterai.",
  },
  {
    slug: "penangkal-petir",
    label: "Pemasangan Penangkal Petir",
    icon: "Zap",
    description: "Proteksi petir (konvensional/elektrostatis) untuk bangunan.",
  },
  {
    slug: "instalasi-industri",
    label: "Instalasi Industri",
    icon: "Factory",
    description: "Panel daya, motor, MCCB, kontaktor untuk pabrik & komersial.",
  },
  {
    slug: "instalasi-genset",
    label: "Instalasi Genset",
    icon: "Power",
    description: "Pemasangan genset + ATS/AMF & sinkronisasi ke instalasi.",
  },
];

export const serviceSlugs = services.map((s) => s.slug);
export function serviceBySlug(slug: string): ServiceMeta | undefined {
  return services.find((s) => s.slug === slug);
}
export function serviceLabel(slug: string): string {
  return serviceBySlug(slug)?.label ?? slug;
}
