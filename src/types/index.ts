export type MarketplaceId = "shopee" | "tiktok" | "tokopedia" | "bukalapak";

/**
 * How a product is offered. The default `affiliate` keeps the current model
 * (redirect to a marketplace). `direct` / `both` unlock in-house checkout once
 * commerce is enabled — see docs/COMMERCE.md.
 */
export type SaleMode = "affiliate" | "direct" | "both";

export interface PriceOffer {
  marketplace: MarketplaceId;
  price: number;
  originalPrice?: number;
  rating?: number;
  sold?: number;
  storeName?: string;
  isOfficial?: boolean;
  inStock?: boolean;
  /** ISO timestamp of last price update (for freshness display). */
  updatedAt?: string;
  /** Affiliate deep link. In production this is generated per-marketplace. */
  affiliateUrl: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  /** Category slug (see categories.ts). */
  category: string;
  shortDescription: string;
  description: string;
  /** Lucide icon name used for the visual when no photo is available. */
  icon: string;
  /** Optional hosted image (WebP recommended). */
  image?: string;
  /** Gallery photo URLs (uploaded or external). */
  images?: string[];
  /** Optional product video (YouTube URL or direct MP4). */
  videoUrl?: string;
  specs: ProductSpec[];
  tags: string[];
  offers: PriceOffer[];
  rating: number;
  reviewCount: number;
  featured?: boolean;
  trending?: boolean;
  /** Direct-sales fields (dormant unless commerce is enabled). */
  saleMode?: SaleMode;
  /** In-house price in IDR when sold directly. */
  directPrice?: number;
  /** On-hand stock for direct sales. */
  stock?: number;
  /** Shipping weight in grams (for courier rate calculation). */
  weightGram?: number;
  /** Internal stock-keeping unit. */
  sku?: string;
  /** AI/auto-generated review insight as JSON (pros/cons/bestFor). */
  aiInsight?: string;
}

export type OrderStatus =
  | "pending"
  | "paid"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled";

export interface OrderItem {
  productId?: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  number: string;
  status: OrderStatus;
  customerName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  shippingCourier?: string;
  trackingNumber?: string;
  note?: string;
  createdAt: string;
  items: OrderItem[];
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  /** Lucide icon name. */
  icon: string;
  /** Accent gradient utility classes for the category card. */
  gradient: string;
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  /** Markdown-ish body rendered as simple paragraphs in the demo. */
  content: string;
  category: string;
  author: string;
  publishedAt: string;
  /** Estimated reading time in minutes. */
  readingTime: number;
  icon: string;
  tags: string[];
  faqs?: { question: string; answer: string }[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

/** Best (lowest) price offer helper shape. */
export interface PriceSummary {
  lowest: number;
  highest: number;
  best: PriceOffer;
}
