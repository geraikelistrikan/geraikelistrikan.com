import type { Article } from "@/types";

export const articles: Article[] = [
  {
    slug: "cara-memilih-mcb-yang-tepat",
    title: "Cara Memilih MCB yang Tepat untuk Rumah Anda",
    excerpt:
      "Panduan lengkap memilih rating MCB sesuai daya listrik, agar instalasi aman dan tidak sering jepret.",
    category: "Proteksi",
    author: "Tim Gerai Kelistrikan",
    publishedAt: "2026-05-12",
    readingTime: 6,
    icon: "ShieldCheck",
    tags: ["mcb", "proteksi", "instalasi"],
    content:
      "MCB (Miniature Circuit Breaker) adalah komponen proteksi paling penting dalam instalasi listrik rumah. Fungsinya memutus arus secara otomatis saat terjadi beban berlebih (overload) atau hubung singkat (short circuit).\n\nMemilih rating MCB yang tepat sangat penting. MCB terlalu kecil akan sering jepret, sedangkan MCB terlalu besar tidak akan melindungi kabel dari panas berlebih.\n\nRumus dasarnya: hitung arus beban dengan I = P / (V × pf), lalu pilih MCB standar di atas hasil tersebut dengan faktor keamanan 1,25. Gunakan kalkulator sizing MCB kami untuk hasil instan.\n\nUntuk grup penerangan biasanya cukup MCB 2–6A, sedangkan grup stopkontak memerlukan 10–16A. MCB utama disesuaikan dengan daya tersambung PLN Anda.",
    faqs: [
      {
        question: "Apa beda MCB kurva B dan kurva C?",
        answer:
          "Kurva B trip pada 3–5x arus nominal (cocok untuk beban resistif seperti lampu), sedangkan kurva C trip pada 5–10x (cocok untuk beban dengan lonjakan awal seperti motor/AC). Untuk rumah, kurva C paling umum.",
      },
      {
        question: "Kenapa MCB saya sering jepret?",
        answer:
          "Penyebab umum: beban melebihi rating MCB, terjadi korsleting, atau MCB sudah lemah. Kurangi beban serentak atau naikkan kapasitas instalasi sesuai perhitungan.",
      },
    ],
  },
  {
    slug: "panduan-ukuran-kabel-listrik",
    title: "Panduan Ukuran Kabel Listrik Sesuai Beban",
    excerpt:
      "Salah pilih ukuran kabel bisa menyebabkan kabel panas dan kebakaran. Ini cara menentukannya dengan benar.",
    category: "Kabel",
    author: "Tim Gerai Kelistrikan",
    publishedAt: "2026-04-28",
    readingTime: 7,
    icon: "Cable",
    tags: ["kabel", "nym", "kha"],
    content:
      "Ukuran kabel (luas penampang dalam mm²) menentukan kemampuan hantar arus (KHA). Memilih kabel terlalu kecil membuat kabel panas, rugi tegangan besar, dan berisiko kebakaran.\n\nLangkah praktis: hitung arus beban, tambahkan faktor keamanan 1,25, lalu pilih kabel yang KHA-nya lebih besar dari arus rancang tersebut.\n\nSebagai patokan kasar untuk kabel tembaga: 1,5mm² ≈ 16A (penerangan), 2,5mm² ≈ 20A (stopkontak), 4mm² ≈ 28A, dan 6mm² ≈ 36A. Untuk jarak jauh, pertimbangkan juga rugi tegangan (voltage drop).\n\nGunakan kalkulator ukuran kabel kami untuk mendapatkan rekomendasi instan berdasarkan daya, tegangan, dan jumlah fasa.",
    faqs: [
      {
        question: "Apa beda kabel NYM, NYA, dan NYY?",
        answer:
          "NYA: kabel inti tunggal, dipasang dalam pipa. NYM: berinti banyak dengan isolasi ganda, untuk instalasi dalam/luar tembok. NYY: berisolasi tebal, tahan untuk ditanam dalam tanah.",
      },
    ],
  },
  {
    slug: "menghitung-kebutuhan-panel-surya",
    title: "Cara Menghitung Kebutuhan Panel Surya Rumah",
    excerpt:
      "Mau pasang PLTS atap atau sistem off-grid? Pelajari cara menghitung jumlah panel dan baterai yang dibutuhkan.",
    category: "Solar",
    author: "Tim Gerai Kelistrikan",
    publishedAt: "2026-06-05",
    readingTime: 8,
    icon: "Sun",
    tags: ["panel surya", "plts", "off-grid"],
    content:
      "Sistem panel surya dirancang berdasarkan konsumsi energi harian (kWh/hari), jam matahari puncak (peak sun hours), dan efisiensi sistem.\n\nDi Indonesia, jam matahari puncak rata-rata 4–5 jam. Efisiensi sistem off-grid biasanya 70–80% karena rugi pada kabel, inverter, dan baterai.\n\nRumus jumlah panel: Total Wp = (kWh harian × 1000) / (PSH × efisiensi). Lalu bagi dengan kapasitas panel (mis. 100Wp) dan bulatkan ke atas.\n\nUntuk baterai: kapasitas Ah = (Wh harian × hari otonomi) / (tegangan sistem × DoD × efisiensi). Lithium memungkinkan DoD hingga 80%, sedangkan aki basah sebaiknya 50%.\n\nCoba kalkulator panel surya kami untuk estimasi cepat sebelum berkonsultasi dengan installer.",
    faqs: [
      {
        question: "Apa itu peak sun hours?",
        answer:
          "Peak sun hours (jam matahari puncak) adalah jumlah jam ekuivalen saat intensitas matahari mencapai 1000 W/m². Di Indonesia rata-rata 4–5 jam per hari.",
      },
    ],
  },
  {
    slug: "tips-hemat-listrik-rumah",
    title: "10 Tips Hemat Listrik Rumah yang Terbukti Ampuh",
    excerpt:
      "Tagihan listrik membengkak? Terapkan langkah sederhana ini untuk memangkas konsumsi energi rumah Anda.",
    category: "Tips",
    author: "Tim Gerai Kelistrikan",
    publishedAt: "2026-06-15",
    readingTime: 5,
    icon: "Lightbulb",
    tags: ["hemat energi", "tips", "tagihan listrik"],
    content:
      "Menghemat listrik tidak harus mahal. Mulai dari mengganti lampu pijar ke LED yang hemat hingga 90% energi, mencabut charger saat tidak dipakai, dan mengatur suhu AC di 24–25°C.\n\nGunakan kalkulator beban listrik kami untuk mengetahui peralatan mana yang paling boros, lalu prioritaskan penggantian ke perangkat hemat energi.\n\nPerawatan rutin juga penting: bersihkan filter AC, hindari membuka kulkas terlalu lama, dan manfaatkan timer untuk perangkat tertentu.",
    faqs: [
      {
        question: "Apakah mematikan perangkat di standby benar-benar hemat?",
        answer:
          "Ya. Perangkat dalam mode standby tetap menarik daya (phantom load) yang bisa mencapai 5–10% tagihan. Cabut atau gunakan colokan dengan saklar.",
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}
