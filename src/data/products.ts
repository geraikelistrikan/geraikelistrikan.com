import type { Product, MarketplaceId, PriceOffer, PriceSummary } from "@/types";

/** Marketplace search-link builders (replace with real affiliate deep links in prod). */
const link: Record<MarketplaceId, (q: string) => string> = {
  shopee: (q) => `https://shopee.co.id/search?keyword=${encodeURIComponent(q)}`,
  tokopedia: (q) => `https://www.tokopedia.com/search?st=product&q=${encodeURIComponent(q)}`,
  tiktok: (q) => `https://www.tiktok.com/search?q=${encodeURIComponent(q)}`,
  bukalapak: (q) => `https://www.bukalapak.com/products?search%5Bkeywords%5D=${encodeURIComponent(q)}`,
};

interface OfferInput {
  marketplace: MarketplaceId;
  price: number;
  originalPrice?: number;
  rating?: number;
  sold?: number;
  storeName?: string;
  isOfficial?: boolean;
}

function offers(name: string, list: OfferInput[]): PriceOffer[] {
  return list.map((o) => ({ ...o, affiliateUrl: link[o.marketplace](name) }));
}

export const products: Product[] = [
  {
    id: "mcb-schneider-domae-2a",
    slug: "mcb-schneider-domae-2a-1-phase",
    name: "MCB Schneider Domae 2A 1 Phase",
    brand: "Schneider Electric",
    category: "mcb-proteksi",
    icon: "ShieldCheck",
    shortDescription: "MCB 1 phase 2 Ampere, breaking capacity 4.5kA, standar SNI.",
    description:
      "MCB (Miniature Circuit Breaker) Schneider seri Domae 2A untuk proteksi beban kecil seperti penerangan. Breaking capacity 4.5kA, kurva C, dengan sertifikasi SNI dan LMK. Cocok untuk instalasi rumah tinggal.",
    specs: [
      { label: "Rating Arus", value: "2 A" },
      { label: "Jumlah Pole", value: "1 Pole" },
      { label: "Breaking Capacity", value: "4.5 kA" },
      { label: "Kurva", value: "Tipe C" },
      { label: "Sertifikasi", value: "SNI, LMK" },
    ],
    tags: ["mcb", "schneider", "proteksi", "sni"],
    rating: 4.9,
    reviewCount: 1280,
    featured: true,
    offers: offers("MCB Schneider Domae 2A", [
      { marketplace: "shopee", price: 38500, originalPrice: 48000, rating: 4.9, sold: 5200, storeName: "Schneider Official", isOfficial: true },
      { marketplace: "tokopedia", price: 41000, originalPrice: 49000, rating: 4.8, sold: 3100, storeName: "Toko Listrik Jaya" },
      { marketplace: "tiktok", price: 36900, originalPrice: 47000, rating: 4.9, sold: 980 },
      { marketplace: "bukalapak", price: 43000, rating: 4.7, sold: 410 },
    ]),
  },
  {
    id: "mcb-schneider-10a",
    slug: "mcb-schneider-domae-10a",
    name: "MCB Schneider Domae 10A 1 Phase",
    brand: "Schneider Electric",
    category: "mcb-proteksi",
    icon: "ShieldCheck",
    shortDescription: "MCB 10A untuk grup stopkontak & beban menengah rumah.",
    description:
      "MCB Schneider Domae 10A, ideal untuk grup stopkontak dan beban menengah. Kurva C, breaking capacity 4.5kA, terminal jepit kuat anti-kendur.",
    specs: [
      { label: "Rating Arus", value: "10 A" },
      { label: "Jumlah Pole", value: "1 Pole" },
      { label: "Breaking Capacity", value: "4.5 kA" },
      { label: "Kurva", value: "Tipe C" },
    ],
    tags: ["mcb", "schneider", "10a"],
    rating: 4.8,
    reviewCount: 940,
    trending: true,
    offers: offers("MCB Schneider Domae 10A", [
      { marketplace: "shopee", price: 39900, originalPrice: 52000, rating: 4.9, sold: 4100, storeName: "Schneider Official", isOfficial: true },
      { marketplace: "tokopedia", price: 42500, rating: 4.8, sold: 2200 },
      { marketplace: "tiktok", price: 38000, originalPrice: 50000, rating: 4.8, sold: 1500 },
    ]),
  },
  {
    id: "rcbo-schneider-25a",
    slug: "rcbo-schneider-25a-30ma",
    name: "RCBO Schneider 25A 30mA",
    brand: "Schneider Electric",
    category: "mcb-proteksi",
    icon: "ShieldCheck",
    shortDescription: "Proteksi 2-in-1: arus lebih + kebocoran arus (anti setrum).",
    description:
      "RCBO Schneider menggabungkan fungsi MCB dan ELCB dalam satu modul. Sensitivitas 30mA melindungi dari sengatan listrik dan kebocoran arus. Wajib untuk kamar mandi & area basah.",
    specs: [
      { label: "Rating Arus", value: "25 A" },
      { label: "Sensitivitas", value: "30 mA" },
      { label: "Jumlah Pole", value: "1P+N" },
      { label: "Breaking Capacity", value: "6 kA" },
    ],
    tags: ["rcbo", "elcb", "proteksi", "anti setrum"],
    rating: 4.9,
    reviewCount: 320,
    featured: true,
    offers: offers("RCBO Schneider 25A 30mA", [
      { marketplace: "shopee", price: 312000, originalPrice: 365000, rating: 4.9, sold: 620, storeName: "Schneider Official", isOfficial: true },
      { marketplace: "tokopedia", price: 298000, originalPrice: 350000, rating: 4.9, sold: 540 },
      { marketplace: "bukalapak", price: 325000, rating: 4.8, sold: 120 },
    ]),
  },
  {
    id: "kabel-nym-3x2-5-supreme",
    slug: "kabel-nym-3x2-5mm-supreme-50m",
    name: "Kabel NYM 3x2.5mm Supreme (50m)",
    brand: "Supreme",
    category: "kabel",
    icon: "Cable",
    shortDescription: "Kabel instalasi 3 inti 2.5mm², tembaga murni, SNI.",
    description:
      "Kabel NYM Supreme 3x2.5mm² untuk instalasi listrik rumah & gedung. Konduktor tembaga murni, isolasi PVC ganda tahan panas. Cocok untuk grup stopkontak hingga ~10A. Panjang 50 meter.",
    specs: [
      { label: "Tipe", value: "NYM" },
      { label: "Jumlah Inti", value: "3 inti" },
      { label: "Luas Penampang", value: "2.5 mm²" },
      { label: "Material", value: "Tembaga murni" },
      { label: "Panjang", value: "50 meter" },
      { label: "Sertifikasi", value: "SNI" },
    ],
    tags: ["kabel", "nym", "supreme", "tembaga"],
    rating: 4.8,
    reviewCount: 760,
    trending: true,
    featured: true,
    offers: offers("Kabel NYM 3x2.5 Supreme 50m", [
      { marketplace: "shopee", price: 712000, originalPrice: 820000, rating: 4.8, sold: 1300 },
      { marketplace: "tokopedia", price: 698000, originalPrice: 800000, rating: 4.9, sold: 880, isOfficial: true, storeName: "Supreme Official" },
      { marketplace: "tiktok", price: 689000, rating: 4.7, sold: 540 },
      { marketplace: "bukalapak", price: 725000, rating: 4.7, sold: 210 },
    ]),
  },
  {
    id: "kabel-nya-2-5-eterna",
    slug: "kabel-nya-2-5mm-eterna-100m",
    name: "Kabel NYA 2.5mm Eterna (100m)",
    brand: "Eterna",
    category: "kabel",
    icon: "Cable",
    shortDescription: "Kabel tunggal 2.5mm² untuk dalam pipa conduit.",
    description:
      "Kabel NYA Eterna 2.5mm², kabel inti tunggal berisolasi PVC untuk instalasi dalam pipa. Tembaga berkualitas, fleksibel, dan ekonomis. Roll 100 meter.",
    specs: [
      { label: "Tipe", value: "NYA" },
      { label: "Luas Penampang", value: "2.5 mm²" },
      { label: "Material", value: "Tembaga" },
      { label: "Panjang", value: "100 meter" },
    ],
    tags: ["kabel", "nya", "eterna"],
    rating: 4.7,
    reviewCount: 410,
    offers: offers("Kabel NYA 2.5 Eterna 100m", [
      { marketplace: "shopee", price: 385000, originalPrice: 450000, rating: 4.7, sold: 920 },
      { marketplace: "tokopedia", price: 399000, rating: 4.8, sold: 430 },
      { marketplace: "tiktok", price: 375000, originalPrice: 440000, rating: 4.6, sold: 260 },
    ]),
  },
  {
    id: "saklar-panasonic-style",
    slug: "saklar-tunggal-panasonic-style",
    name: "Saklar Tunggal Panasonic Style",
    brand: "Panasonic",
    category: "saklar-stopkontak",
    icon: "ToggleRight",
    shortDescription: "Saklar tunggal desain modern, kontak perak tahan lama.",
    description:
      "Saklar tunggal Panasonic seri Style dengan material flame-retardant dan kontak berlapis perak untuk keawetan maksimal. Desain minimalis cocok untuk interior modern.",
    specs: [
      { label: "Tipe", value: "Saklar Tunggal" },
      { label: "Rating", value: "10A 250V" },
      { label: "Material", value: "Flame retardant" },
      { label: "Garansi", value: "Resmi Panasonic" },
    ],
    tags: ["saklar", "panasonic", "interior"],
    rating: 4.8,
    reviewCount: 1520,
    offers: offers("Saklar Panasonic Style tunggal", [
      { marketplace: "shopee", price: 28500, originalPrice: 42000, rating: 4.9, sold: 8800, isOfficial: true, storeName: "Panasonic Official" },
      { marketplace: "tiktok", price: 26900, originalPrice: 40000, rating: 4.8, sold: 3200 },
      { marketplace: "tokopedia", price: 31000, rating: 4.8, sold: 1900 },
    ]),
  },
  {
    id: "stopkontak-panasonic-2lubang",
    slug: "stopkontak-panasonic-2-lubang-arde",
    name: "Stopkontak Panasonic 2 Lubang + Arde",
    brand: "Panasonic",
    category: "saklar-stopkontak",
    icon: "Plug",
    shortDescription: "Stopkontak dinding dengan grounding, aman & kokoh.",
    description:
      "Stopkontak Panasonic 2 lubang dengan pin arde (grounding) untuk keamanan ekstra. Penutup geser pelindung anak, dan terminal kuat. Standar instalasi rumah modern.",
    specs: [
      { label: "Tipe", value: "2 Lubang + Arde" },
      { label: "Rating", value: "16A 250V" },
      { label: "Fitur", value: "Child protection" },
    ],
    tags: ["stopkontak", "panasonic", "arde", "grounding"],
    rating: 4.8,
    reviewCount: 2100,
    trending: true,
    offers: offers("Stopkontak Panasonic 2 lubang arde", [
      { marketplace: "shopee", price: 35900, originalPrice: 55000, rating: 4.9, sold: 6400, isOfficial: true, storeName: "Panasonic Official" },
      { marketplace: "tokopedia", price: 38000, rating: 4.8, sold: 2800 },
      { marketplace: "tiktok", price: 34500, originalPrice: 52000, rating: 4.8, sold: 1700 },
      { marketplace: "bukalapak", price: 39900, rating: 4.7, sold: 320 },
    ]),
  },
  {
    id: "panel-surya-100wp-mono",
    slug: "panel-surya-100wp-monocrystalline",
    name: "Panel Surya 100Wp Monocrystalline",
    brand: "SolarKita",
    category: "panel-surya",
    icon: "Sun",
    shortDescription: "Solar panel mono 100Wp efisiensi tinggi untuk off-grid.",
    description:
      "Panel surya monocrystalline 100Wp dengan efisiensi konversi tinggi. Frame aluminium anti-korosi dan kaca tempered tahan cuaca. Cocok untuk sistem off-grid, lampu taman, dan PJU mini.",
    specs: [
      { label: "Daya", value: "100 Wp" },
      { label: "Tipe Sel", value: "Monocrystalline" },
      { label: "Tegangan", value: "18V (Vmp)" },
      { label: "Frame", value: "Aluminium anti-korosi" },
      { label: "Toleransi", value: "+3%" },
    ],
    tags: ["panel surya", "solar", "monocrystalline", "off-grid"],
    rating: 4.7,
    reviewCount: 540,
    featured: true,
    offers: offers("Panel Surya 100Wp Monocrystalline", [
      { marketplace: "shopee", price: 785000, originalPrice: 1050000, rating: 4.8, sold: 1100 },
      { marketplace: "tokopedia", price: 815000, rating: 4.7, sold: 620 },
      { marketplace: "tiktok", price: 769000, originalPrice: 999000, rating: 4.7, sold: 480 },
    ]),
  },
  {
    id: "scc-mppt-30a",
    slug: "solar-charge-controller-mppt-30a",
    name: "Solar Charge Controller MPPT 30A",
    brand: "PowMr",
    category: "panel-surya",
    icon: "BatteryCharging",
    shortDescription: "SCC MPPT 30A, efisiensi pengisian hingga 99%.",
    description:
      "Solar Charge Controller MPPT 30A dengan layar LCD, dual USB, dan proteksi lengkap (overcharge, over-discharge, short circuit). Mendukung baterai lead-acid & lithium.",
    specs: [
      { label: "Arus Charge", value: "30 A" },
      { label: "Tipe", value: "MPPT" },
      { label: "Efisiensi", value: "≤ 99%" },
      { label: "Baterai", value: "12V/24V auto" },
    ],
    tags: ["scc", "mppt", "solar", "charge controller"],
    rating: 4.6,
    reviewCount: 290,
    offers: offers("Solar Charge Controller MPPT 30A", [
      { marketplace: "shopee", price: 389000, originalPrice: 580000, rating: 4.7, sold: 760 },
      { marketplace: "tiktok", price: 365000, originalPrice: 560000, rating: 4.6, sold: 410 },
      { marketplace: "tokopedia", price: 410000, rating: 4.6, sold: 230 },
    ]),
  },
  {
    id: "inverter-1000w-psw",
    slug: "inverter-pure-sine-wave-1000w",
    name: "Inverter Pure Sine Wave 1000W",
    brand: "Suoer",
    category: "panel-surya",
    icon: "Zap",
    shortDescription: "Inverter gelombang murni 1000W, aman untuk elektronik.",
    description:
      "Inverter pure sine wave 1000W mengubah DC 12V ke AC 220V dengan gelombang murni, aman untuk perangkat elektronik sensitif seperti kulkas, TV, dan komputer. Dilengkapi kipas pendingin dan proteksi penuh.",
    specs: [
      { label: "Daya Kontinu", value: "1000 W" },
      { label: "Daya Puncak", value: "2000 W" },
      { label: "Gelombang", value: "Pure Sine Wave" },
      { label: "Input", value: "DC 12V" },
      { label: "Output", value: "AC 220V" },
    ],
    tags: ["inverter", "pure sine wave", "solar", "off-grid"],
    rating: 4.6,
    reviewCount: 175,
    offers: offers("Inverter Pure Sine Wave 1000W", [
      { marketplace: "shopee", price: 1285000, originalPrice: 1750000, rating: 4.7, sold: 340 },
      { marketplace: "tokopedia", price: 1349000, rating: 4.6, sold: 180 },
      { marketplace: "bukalapak", price: 1399000, rating: 4.5, sold: 60 },
    ]),
  },
  {
    id: "lampu-led-philips-12w",
    slug: "lampu-led-philips-12w-cool-daylight",
    name: "Lampu LED Philips 12W Cool Daylight",
    brand: "Philips",
    category: "lampu-led",
    icon: "Lightbulb",
    shortDescription: "Bohlam LED 12W setara 100W, hemat 90% energi.",
    description:
      "Lampu LED Philips 12W menghasilkan cahaya terang setara bohlam pijar 100W namun hemat hingga 90% energi. Cahaya Cool Daylight 6500K, fitting E27, umur pakai hingga 15.000 jam.",
    specs: [
      { label: "Daya", value: "12 W" },
      { label: "Setara", value: "± 100 W pijar" },
      { label: "Warna Cahaya", value: "6500K Cool Daylight" },
      { label: "Fitting", value: "E27" },
      { label: "Umur Pakai", value: "15.000 jam" },
    ],
    tags: ["lampu", "led", "philips", "hemat energi"],
    rating: 4.9,
    reviewCount: 3400,
    trending: true,
    featured: true,
    offers: offers("Lampu LED Philips 12W", [
      { marketplace: "shopee", price: 36500, originalPrice: 55000, rating: 4.9, sold: 12000, isOfficial: true, storeName: "Philips Official" },
      { marketplace: "tiktok", price: 34900, originalPrice: 52000, rating: 4.9, sold: 7800 },
      { marketplace: "tokopedia", price: 38000, rating: 4.8, sold: 4200 },
      { marketplace: "bukalapak", price: 41000, rating: 4.7, sold: 680 },
    ]),
  },
  {
    id: "lampu-led-hannochs-15w-5pcs",
    slug: "lampu-led-hannochs-15w-isi-5",
    name: "Lampu LED Hannochs 15W (isi 5)",
    brand: "Hannochs",
    category: "lampu-led",
    icon: "Lightbulb",
    shortDescription: "Paket 5 bohlam LED 15W putih, ekonomis & terang.",
    description:
      "Paket hemat 5 buah lampu LED Hannochs 15W. Cahaya putih terang, fitting E27, cocok untuk seluruh ruangan rumah. Garansi resmi Hannochs.",
    specs: [
      { label: "Daya", value: "15 W / pcs" },
      { label: "Isi", value: "5 pcs" },
      { label: "Warna Cahaya", value: "Putih 6500K" },
      { label: "Fitting", value: "E27" },
    ],
    tags: ["lampu", "led", "hannochs", "paket"],
    rating: 4.7,
    reviewCount: 980,
    offers: offers("Lampu LED Hannochs 15W isi 5", [
      { marketplace: "shopee", price: 92000, originalPrice: 130000, rating: 4.8, sold: 5400 },
      { marketplace: "tiktok", price: 88500, originalPrice: 125000, rating: 4.7, sold: 2600 },
      { marketplace: "tokopedia", price: 95000, rating: 4.7, sold: 1400 },
    ]),
  },
  {
    id: "box-mcb-4-group",
    slug: "box-mcb-4-group-ip40",
    name: "Box MCB 4 Group IP40",
    brand: "Hager",
    category: "panel-box",
    icon: "Package",
    shortDescription: "Box panel 4 grup, bahan tahan api, mudah dipasang.",
    description:
      "Box MCB 4 grup dengan rating IP40, material plastik flame-retardant. Muat hingga 4 MCB 1 pole + busbar. Cocok untuk panel distribusi rumah tinggal.",
    specs: [
      { label: "Kapasitas", value: "4 Group" },
      { label: "Proteksi", value: "IP40" },
      { label: "Material", value: "Flame retardant" },
      { label: "Pemasangan", value: "Inbow/Outbow" },
    ],
    tags: ["box mcb", "panel", "distribusi"],
    rating: 4.7,
    reviewCount: 430,
    offers: offers("Box MCB 4 Group", [
      { marketplace: "shopee", price: 47500, originalPrice: 80000, rating: 4.8, sold: 1900 },
      { marketplace: "tokopedia", price: 52000, rating: 4.7, sold: 760 },
      { marketplace: "bukalapak", price: 55000, rating: 4.6, sold: 180 },
    ]),
  },
  {
    id: "tang-ampere-heles",
    slug: "tang-ampere-clamp-meter-heles",
    name: "Tang Ampere Digital Heles",
    brand: "Heles",
    category: "alat-ukur",
    icon: "Gauge",
    shortDescription: "Clamp meter digital untuk ukur arus AC tanpa putus rangkaian.",
    description:
      "Tang ampere (clamp meter) digital Heles untuk mengukur arus AC, tegangan, dan resistansi. Layar LCD jelas, rahang besar, dengan fungsi data hold. Wajib bagi teknisi listrik.",
    specs: [
      { label: "Pengukuran", value: "Arus AC, Tegangan, Resistansi" },
      { label: "Display", value: "LCD digital" },
      { label: "Fitur", value: "Data hold" },
      { label: "Bukaan Rahang", value: "± 28 mm" },
    ],
    tags: ["tang ampere", "clamp meter", "alat ukur", "heles"],
    rating: 4.6,
    reviewCount: 610,
    trending: true,
    offers: offers("Tang Ampere Digital Heles", [
      { marketplace: "shopee", price: 185000, originalPrice: 280000, rating: 4.7, sold: 2300 },
      { marketplace: "tiktok", price: 179000, originalPrice: 270000, rating: 4.6, sold: 1100 },
      { marketplace: "tokopedia", price: 195000, rating: 4.6, sold: 740 },
    ]),
  },
  {
    id: "multimeter-sanwa-cd800a",
    slug: "multimeter-digital-sanwa-cd800a",
    name: "Multimeter Digital Sanwa CD800a",
    brand: "Sanwa",
    category: "alat-ukur",
    icon: "Gauge",
    shortDescription: "Multimeter digital legendaris, akurat & awet.",
    description:
      "Multimeter digital Sanwa CD800a buatan Jepang, standar industri untuk pengukuran tegangan, arus, resistansi, kapasitansi, dan frekuensi. Akurasi tinggi dengan auto-range.",
    specs: [
      { label: "Tipe", value: "Digital Auto-range" },
      { label: "Pengukuran", value: "V, A, Ω, F, Hz" },
      { label: "Display", value: "4000 count" },
      { label: "Asal", value: "Japan brand" },
    ],
    tags: ["multimeter", "sanwa", "alat ukur"],
    rating: 4.9,
    reviewCount: 850,
    featured: true,
    offers: offers("Multimeter Sanwa CD800a", [
      { marketplace: "shopee", price: 875000, originalPrice: 1100000, rating: 4.9, sold: 1600, isOfficial: true, storeName: "Sanwa Official" },
      { marketplace: "tokopedia", price: 899000, rating: 4.9, sold: 920 },
      { marketplace: "tiktok", price: 869000, rating: 4.8, sold: 540 },
    ]),
  },
  {
    id: "stabilizer-matsunaga-1000va",
    slug: "stabilizer-matsunaga-1000va",
    name: "Stabilizer Matsunaga 1000VA",
    brand: "Matsunaga",
    category: "stabilizer-ups",
    icon: "BatteryCharging",
    shortDescription: "Penstabil tegangan 1000VA, lindungi alat dari tegangan turun.",
    description:
      "Stabilizer Matsunaga 1000VA menstabilkan tegangan listrik PLN yang naik-turun, melindungi kulkas, TV, dan peralatan elektronik. Servo motor presisi dengan proteksi delay.",
    specs: [
      { label: "Kapasitas", value: "1000 VA" },
      { label: "Tipe", value: "Servo Motor" },
      { label: "Input Range", value: "140V - 245V" },
      { label: "Output", value: "220V ± 2%" },
    ],
    tags: ["stabilizer", "matsunaga", "tegangan"],
    rating: 4.7,
    reviewCount: 520,
    offers: offers("Stabilizer Matsunaga 1000VA", [
      { marketplace: "shopee", price: 268000, originalPrice: 380000, rating: 4.8, sold: 1400 },
      { marketplace: "tokopedia", price: 285000, rating: 4.7, sold: 680 },
      { marketplace: "bukalapak", price: 295000, rating: 4.6, sold: 160 },
    ]),
  },
  {
    id: "mccb-schneider-easypact-100a",
    slug: "mccb-schneider-easypact-cvs-3p-100a",
    name: "MCCB Schneider EasyPact CVS 3P 100A",
    brand: "Schneider Electric",
    category: "mccb",
    icon: "ShieldCheck",
    shortDescription: "MCCB 3 phase 100A 36kA untuk panel distribusi industri.",
    description:
      "Molded Case Circuit Breaker Schneider EasyPact CVS100 3 pole 100A, breaking capacity 36kA. Proteksi termal-magnetik untuk panel distribusi industri dan gedung. Andal untuk beban besar.",
    specs: [
      { label: "Rating Arus", value: "100 A" },
      { label: "Jumlah Pole", value: "3 Pole" },
      { label: "Breaking Capacity", value: "36 kA" },
      { label: "Tipe Proteksi", value: "Termal-Magnetik" },
    ],
    tags: ["mccb", "schneider", "industri", "breaker"],
    rating: 4.8,
    reviewCount: 210,
    featured: true,
    offers: offers("MCCB Schneider EasyPact 3P 100A", [
      { marketplace: "shopee", price: 985000, originalPrice: 1250000, rating: 4.8, sold: 320, isOfficial: true, storeName: "Schneider Official" },
      { marketplace: "tokopedia", price: 1010000, rating: 4.8, sold: 180 },
      { marketplace: "bukalapak", price: 1050000, rating: 4.7, sold: 64 },
    ]),
  },
  {
    id: "kontaktor-schneider-lc1d25",
    slug: "kontaktor-schneider-lc1d25-25a-3p",
    name: "Kontaktor Schneider LC1D25 25A 3P",
    brand: "Schneider Electric",
    category: "kontaktor-relay",
    icon: "Power",
    shortDescription: "Kontaktor 3 phase 25A coil 220V untuk kontrol motor.",
    description:
      "Kontaktor Schneider TeSys LC1D25 25A 3 pole dengan coil 220V AC. Untuk start/stop motor dan beban induktif. Kontak bantu 1NO+1NC, tahan ribuan siklus operasi.",
    specs: [
      { label: "Rating Arus", value: "25 A (AC-3)" },
      { label: "Coil", value: "220V AC" },
      { label: "Pole", value: "3 Pole" },
      { label: "Kontak Bantu", value: "1NO + 1NC" },
    ],
    tags: ["kontaktor", "schneider", "motor", "tesys"],
    rating: 4.8,
    reviewCount: 340,
    trending: true,
    offers: offers("Kontaktor Schneider LC1D25 220V", [
      { marketplace: "shopee", price: 298000, originalPrice: 420000, rating: 4.8, sold: 760, isOfficial: true, storeName: "Schneider Official" },
      { marketplace: "tiktok", price: 289000, originalPrice: 410000, rating: 4.7, sold: 410 },
      { marketplace: "tokopedia", price: 315000, rating: 4.8, sold: 230 },
    ]),
  },
  {
    id: "relay-omron-my2n-220v",
    slug: "relay-omron-my2n-220v-socket",
    name: "Relay Omron MY2N 220V + Socket",
    brand: "Omron",
    category: "kontaktor-relay",
    icon: "Power",
    shortDescription: "Relay 8 pin 2 pole 220V lengkap dengan socket PYF08A.",
    description:
      "Relay Omron MY2N 8 pin 2 pole coil 220V AC, lengkap dengan socket PYF08A. Untuk rangkaian kontrol, otomasi, dan panel kelistrikan. Indikator LED dan tuas pengetes.",
    specs: [
      { label: "Tipe", value: "MY2N 8 pin" },
      { label: "Coil", value: "220V AC" },
      { label: "Kontak", value: "2 Pole (DPDT)" },
      { label: "Termasuk", value: "Socket PYF08A" },
    ],
    tags: ["relay", "omron", "kontrol", "otomasi"],
    rating: 4.7,
    reviewCount: 520,
    offers: offers("Relay Omron MY2N 220V socket", [
      { marketplace: "shopee", price: 38000, originalPrice: 60000, rating: 4.8, sold: 3200 },
      { marketplace: "tiktok", price: 36500, rating: 4.7, sold: 1400 },
      { marketplace: "tokopedia", price: 41000, rating: 4.7, sold: 880 },
    ]),
  },
  {
    id: "grounding-rod-tembaga-58",
    slug: "grounding-rod-tembaga-5-8-1-2m",
    name: "Grounding Rod Tembaga 5/8\" 1.2m",
    brand: "Eritech",
    category: "grounding",
    icon: "Anchor",
    shortDescription: "Batang arde tembaga berlapis untuk sistem pembumian.",
    description:
      "Grounding rod (batang arde) diameter 5/8 inci panjang 1.2 meter, copper bonded. Untuk sistem pembumian instalasi listrik dan penyalur petir agar aman dari kebocoran arus & sambaran.",
    specs: [
      { label: "Diameter", value: '5/8"' },
      { label: "Panjang", value: "1.2 meter" },
      { label: "Material", value: "Copper bonded" },
    ],
    tags: ["grounding", "arde", "pembumian", "petir"],
    rating: 4.7,
    reviewCount: 290,
    offers: offers("Grounding Rod Tembaga 5/8 1.2m", [
      { marketplace: "shopee", price: 48000, originalPrice: 90000, rating: 4.7, sold: 1600 },
      { marketplace: "tokopedia", price: 52000, rating: 4.7, sold: 540 },
      { marketplace: "bukalapak", price: 55000, rating: 4.6, sold: 210 },
    ]),
  },
  {
    id: "kawat-bc-16mm",
    slug: "kawat-bc-16mm-grounding-per-meter",
    name: "Kawat BC 16mm Grounding (per meter)",
    brand: "Supreme",
    category: "grounding",
    icon: "Anchor",
    shortDescription: "Kawat tembaga telanjang BC 16mm² untuk pembumian.",
    description:
      "Kawat BC (Bare Copper) 16mm² tembaga telanjang untuk penghantar pembumian dan penyalur petir. Konduktivitas tinggi, fleksibel, dijual per meter.",
    specs: [
      { label: "Luas Penampang", value: "16 mm²" },
      { label: "Material", value: "Tembaga (bare copper)" },
      { label: "Satuan", value: "Per meter" },
    ],
    tags: ["kawat bc", "grounding", "tembaga", "pembumian"],
    rating: 4.8,
    reviewCount: 180,
    offers: offers("Kawat BC 16mm grounding", [
      { marketplace: "shopee", price: 32000, originalPrice: 45000, rating: 4.8, sold: 2400 },
      { marketplace: "tokopedia", price: 35000, rating: 4.7, sold: 760 },
    ]),
  },
  {
    id: "megger-kyoritsu-3005a",
    slug: "insulation-tester-megger-kyoritsu-3005a",
    name: "Insulation Tester (Megger) Kyoritsu 3005A",
    brand: "Kyoritsu",
    category: "alat-ukur",
    icon: "Gauge",
    shortDescription: "Megger uji tahanan isolasi 250/500/1000V, buatan Jepang.",
    description:
      "Insulation tester (megger) Kyoritsu 3005A untuk mengukur tahanan isolasi pada tegangan 250V/500V/1000V. Wajib untuk uji kelayakan instalasi (SLO) dan pemeliharaan. Akurat dan kokoh.",
    specs: [
      { label: "Tegangan Uji", value: "250 / 500 / 1000 V" },
      { label: "Range", value: "0–2000 MΩ" },
      { label: "Fungsi", value: "Insulation + Continuity" },
      { label: "Asal", value: "Japan brand" },
    ],
    tags: ["megger", "insulation tester", "kyoritsu", "slo"],
    rating: 4.9,
    reviewCount: 240,
    featured: true,
    offers: offers("Megger Kyoritsu 3005A", [
      { marketplace: "shopee", price: 1685000, originalPrice: 2200000, rating: 4.9, sold: 320, isOfficial: true, storeName: "Kyoritsu Official" },
      { marketplace: "tokopedia", price: 1725000, rating: 4.9, sold: 160 },
      { marketplace: "tiktok", price: 1659000, rating: 4.8, sold: 90 },
    ]),
  },
  {
    id: "trafo-step-down-1000va",
    slug: "trafo-step-down-1000va-cv",
    name: "Trafo Step Down 1000VA (100V-220V)",
    brand: "CV Power",
    category: "trafo",
    icon: "Cpu",
    shortDescription: "Trafo penurun tegangan 1000VA untuk perangkat impor.",
    description:
      "Trafo step down 1000VA mengubah tegangan 220V ke 110V/100V untuk perangkat elektronik impor (Jepang/AS). Kawat tembaga murni, dilengkapi fuse proteksi dan indikator.",
    specs: [
      { label: "Kapasitas", value: "1000 VA" },
      { label: "Input", value: "220 V" },
      { label: "Output", value: "110 / 100 V" },
      { label: "Material Kawat", value: "Tembaga murni" },
    ],
    tags: ["trafo", "step down", "transformer"],
    rating: 4.6,
    reviewCount: 175,
    offers: offers("Trafo Step Down 1000VA", [
      { marketplace: "shopee", price: 182000, originalPrice: 320000, rating: 4.7, sold: 640 },
      { marketplace: "tokopedia", price: 195000, rating: 4.6, sold: 280 },
      { marketplace: "bukalapak", price: 205000, rating: 4.5, sold: 90 },
    ]),
  },
  {
    id: "lampu-sorot-led-100w",
    slug: "lampu-sorot-led-floodlight-100w-ip66",
    name: "Lampu Sorot LED Floodlight 100W IP66",
    brand: "Fulllux",
    category: "lampu-industri",
    icon: "Lightbulb",
    shortDescription: "Floodlight 100W tahan air IP66 untuk area luar & industri.",
    description:
      "Lampu sorot LED 100W dengan rating IP66 tahan air & debu. Cahaya terang putih untuk halaman, gudang, lapangan, dan area industri. Bodi aluminium pendingin, hemat energi.",
    specs: [
      { label: "Daya", value: "100 W" },
      { label: "Proteksi", value: "IP66 (tahan air)" },
      { label: "Warna Cahaya", value: "Putih 6500K" },
      { label: "Bodi", value: "Aluminium" },
    ],
    tags: ["lampu sorot", "floodlight", "led", "industri", "ip66"],
    rating: 4.7,
    reviewCount: 860,
    offers: offers("Lampu Sorot LED 100W IP66", [
      { marketplace: "shopee", price: 96000, originalPrice: 180000, rating: 4.8, sold: 4200 },
      { marketplace: "tiktok", price: 92000, originalPrice: 170000, rating: 4.7, sold: 1900 },
      { marketplace: "tokopedia", price: 105000, rating: 4.7, sold: 1100 },
    ]),
  },
  {
    id: "high-bay-led-150w",
    slug: "high-bay-led-150w-industri",
    name: "Lampu High Bay LED 150W Industri",
    brand: "Hinolux",
    category: "lampu-industri",
    icon: "Lightbulb",
    shortDescription: "High bay 150W untuk pabrik & gudang langit-langit tinggi.",
    description:
      "Lampu High Bay LED 150W untuk penerangan pabrik, gudang, dan bangunan langit-langit tinggi. Efisiensi tinggi 130lm/W, heatsink besar, umur panjang. Pengganti lampu HPL/SON boros.",
    specs: [
      { label: "Daya", value: "150 W" },
      { label: "Efikasi", value: "± 130 lm/W" },
      { label: "Warna Cahaya", value: "Putih 6500K" },
      { label: "Aplikasi", value: "Pabrik / gudang" },
    ],
    tags: ["high bay", "led", "industri", "pabrik", "gudang"],
    rating: 4.8,
    reviewCount: 420,
    trending: true,
    offers: offers("Lampu High Bay LED 150W", [
      { marketplace: "shopee", price: 325000, originalPrice: 550000, rating: 4.8, sold: 980 },
      { marketplace: "tokopedia", price: 349000, rating: 4.8, sold: 420 },
      { marketplace: "tiktok", price: 318000, originalPrice: 520000, rating: 4.7, sold: 260 },
    ]),
  },
];

/* ----------------------------- Query helpers ----------------------------- */

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return products.filter((p) => p.category === categorySlug);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}

export function getTrendingProducts(): Product[] {
  return products.filter((p) => p.trending);
}

/** Lowest / highest price + best offer across all marketplaces. */
export function priceSummary(product: Product): PriceSummary {
  // Prefer in-stock offers for the headline "best price"; fall back to all.
  const inStock = product.offers.filter((o) => o.inStock !== false);
  const pool = inStock.length > 0 ? inStock : product.offers;
  const sorted = [...pool].sort((a, b) => a.price - b.price);
  const best = sorted[0];
  return {
    lowest: best.price,
    highest: sorted[sorted.length - 1].price,
    best,
  };
}

export function countByCategory(categorySlug: string): number {
  return products.filter((p) => p.category === categorySlug).length;
}
