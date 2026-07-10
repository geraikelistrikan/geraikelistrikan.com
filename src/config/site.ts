import type { MarketplaceId } from "@/types";

export const siteConfig = {
  name: "Gerai Kelistrikan",
  shortName: "Gerai Kelistrikan",
  tagline: "Marketplace & Panduan Kelistrikan Terlengkap",
  domain: "geraikelistrikan.com",
  url: "https://www.geraikelistrikan.com",
  locale: "id_ID",
  description:
    "Bandingkan harga produk kelistrikan dari Shopee, TikTok Shop, Tokopedia & Bukalapak. Dilengkapi kalkulator listrik, asisten AI, dan panduan dari teknisi profesional.",
  keywords: [
    "produk kelistrikan",
    "harga MCB",
    "kabel listrik",
    "panel surya",
    "kalkulator listrik",
    "kalkulator kabel",
    "perbandingan harga",
    "affiliate listrik",
    "instalasi listrik",
    "PLN SLO",
  ],
  contactEmail: "halo@geraikelistrikan.com",
  social: {
    youtube: "https://youtube.com/@geraikelistrikan",
    tiktok: "https://tiktok.com/@geraikelistrikan",
    instagram: "https://instagram.com/geraikelistrikan",
    shopee: "https://shopee.co.id/geraikelistrikan",
  },
} as const;

export interface NavItem {
  title: string;
  href: string;
  description?: string;
}

export const mainNav: NavItem[] = [
  { title: "Produk", href: "/produk", description: "Katalog & banding harga antar-marketplace" },
  { title: "Kalkulator", href: "/kalkulator", description: "6 kalkulator listrik praktis" },
  { title: "Project Builder", href: "/rekomendasi", description: "Susun daftar belanja proyek listrik otomatis" },
  { title: "Cari Teknisi", href: "/jasa", description: "Direktori jasa teknisi listrik tepercaya" },
  { title: "Bandingkan", href: "/bandingkan", description: "Adu spesifikasi & harga produk" },
  { title: "Asisten AI", href: "/asisten-ai", description: "Tanya kebutuhan listrik Anda" },
  { title: "Blog", href: "/blog", description: "Panduan & tips dari teknisi" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Jelajahi",
    items: [
      { title: "Semua Produk", href: "/produk" },
      { title: "Kategori", href: "/produk" },
      { title: "Trending", href: "/produk?sort=trending" },
      { title: "Request Produk", href: "/request-produk" },
      { title: "Wishlist", href: "/wishlist" },
    ],
  },
  {
    title: "Alat Bantu",
    items: [
      { title: "Project Builder", href: "/rekomendasi" },
      { title: "Cari Teknisi", href: "/jasa" },
      { title: "Kalkulator Listrik", href: "/kalkulator" },
      { title: "SLO Assistant", href: "/slo" },
      { title: "PLN Assistant", href: "/pln" },
      { title: "Asisten AI", href: "/asisten-ai" },
    ],
  },
  {
    title: "Informasi",
    items: [
      { title: "Blog & Panduan", href: "/blog" },
      { title: "Video Kelistrikan", href: "/video" },
      { title: "Panduan Gratis (eBook)", href: "/panduan-gratis" },
      { title: "Tentang Kami", href: "/tentang" },
      { title: "Disclaimer Afiliasi", href: "/disclaimer" },
      { title: "Kebijakan Privasi", href: "/privasi" },
      { title: "Syarat & Ketentuan", href: "/ketentuan" },
    ],
  },
];

export interface MarketplaceMeta {
  id: MarketplaceId;
  name: string;
  /** Tailwind text color utility backed by a brand token. */
  textClass: string;
  bgClass: string;
  borderClass: string;
  /** Short label for affiliate disclosure. */
  label: string;
}

export const marketplaces: Record<MarketplaceId, MarketplaceMeta> = {
  shopee: {
    id: "shopee",
    name: "Shopee",
    textClass: "text-shopee",
    bgClass: "bg-shopee",
    borderClass: "border-shopee",
    label: "Shopee",
  },
  tiktok: {
    id: "tiktok",
    name: "TikTok Shop",
    textClass: "text-tiktok",
    bgClass: "bg-tiktok",
    borderClass: "border-tiktok",
    label: "TikTok Shop",
  },
  tokopedia: {
    id: "tokopedia",
    name: "Tokopedia",
    textClass: "text-tokopedia",
    bgClass: "bg-tokopedia",
    borderClass: "border-tokopedia",
    label: "Tokopedia",
  },
  bukalapak: {
    id: "bukalapak",
    name: "Bukalapak",
    textClass: "text-bukalapak",
    bgClass: "bg-bukalapak",
    borderClass: "border-bukalapak",
    label: "Bukalapak",
  },
};

export const marketplaceList = Object.values(marketplaces);

/**
 * Curated affiliate storefront / collection per marketplace.
 * Sending users to YOUR store (instead of a single product) lets them add and
 * check out multiple items in ONE order — protecting commission on multi-item
 * baskets (the main weakness of per-product affiliate links). Override via env.
 */
export const affiliateStores: Record<MarketplaceId, string> = {
  shopee: process.env.NEXT_PUBLIC_STORE_SHOPEE ?? "https://shopee.co.id/geraikelistrikan",
  tiktok: process.env.NEXT_PUBLIC_STORE_TIKTOK ?? "https://www.tiktok.com/@geraikelistrikan",
  tokopedia: process.env.NEXT_PUBLIC_STORE_TOKOPEDIA ?? "https://www.tokopedia.com/geraikelistrikan",
  bukalapak: process.env.NEXT_PUBLIC_STORE_BUKALAPAK ?? "https://www.bukalapak.com/u/geraikelistrikan",
};
