import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";
import type { Article, Category, MarketplaceId, Order, OrderStatus, Product } from "@/types";

/** Site-wide flag that unlocks the in-house direct-sales (checkout) flow. */
export const COMMERCE_FLAG = "commerce_enabled";

/* ---------------------------------------------------------------------------
   Server-side data access. Maps Prisma rows → the same Product/Category/Article
   shapes used across the UI, so components don't change. Do NOT import this
   from client components (it pulls in Prisma) — pass results as props instead.
   --------------------------------------------------------------------------- */

const productInclude = {
  specs: { orderBy: { position: "asc" } },
  tags: true,
  offers: true,
  images: { orderBy: { position: "asc" } },
} as const;

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  icon: string;
  image: string | null;
  videoUrl: string | null;
  rating: number;
  reviewCount: number;
  featured: boolean;
  trending: boolean;
  saleMode: string;
  directPrice: number | null;
  stock: number;
  weightGram: number | null;
  sku: string | null;
  aiInsight: string | null;
  specs: { label: string; value: string }[];
  tags: { tag: string }[];
  images: { url: string }[];
  offers: {
    marketplace: string;
    price: number;
    originalPrice: number | null;
    rating: number | null;
    sold: number | null;
    storeName: string | null;
    isOfficial: boolean;
    inStock: boolean;
    affiliateUrl: string;
    updatedAt: Date;
  }[];
};

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    category: row.categoryId,
    shortDescription: row.shortDescription,
    description: row.description,
    icon: row.icon,
    image: row.image ?? undefined,
    images: row.images.map((i) => i.url),
    videoUrl: row.videoUrl ?? undefined,
    rating: row.rating,
    reviewCount: row.reviewCount,
    featured: row.featured,
    trending: row.trending,
    saleMode: (row.saleMode as Product["saleMode"]) ?? "affiliate",
    directPrice: row.directPrice ?? undefined,
    stock: row.stock ?? 0,
    weightGram: row.weightGram ?? undefined,
    sku: row.sku ?? undefined,
    aiInsight: row.aiInsight ?? undefined,
    specs: row.specs.map((s) => ({ label: s.label, value: s.value })),
    tags: row.tags.map((t) => t.tag),
    offers: row.offers.map((o) => ({
      marketplace: o.marketplace as MarketplaceId,
      price: o.price,
      originalPrice: o.originalPrice ?? undefined,
      rating: o.rating ?? undefined,
      sold: o.sold ?? undefined,
      storeName: o.storeName ?? undefined,
      isOfficial: o.isOfficial,
      inStock: o.inStock,
      updatedAt: o.updatedAt.toISOString(),
      affiliateUrl: o.affiliateUrl,
    })),
  };
}

export async function getProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { deletedAt: null },
    include: productInclude,
    orderBy: { createdAt: "asc" },
  });
  return rows.map((r) => toProduct(r as unknown as ProductRow));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await prisma.product.findFirst({
    where: { slug, deletedAt: null },
    include: productInclude,
  });
  return row ? toProduct(row as unknown as ProductRow) : null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const row = await prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: productInclude,
  });
  return row ? toProduct(row as unknown as ProductRow) : null;
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { categoryId: categorySlug, deletedAt: null },
    include: productInclude,
  });
  return rows.map((r) => toProduct(r as unknown as ProductRow));
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { featured: true, deletedAt: null },
    include: productInclude,
  });
  return rows.map((r) => toProduct(r as unknown as ProductRow));
}

export async function getTrendingProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { trending: true, deletedAt: null },
    include: productInclude,
  });
  return rows.map((r) => toProduct(r as unknown as ProductRow));
}

export async function getCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({ orderBy: { createdAt: "asc" } });
  return rows.map((c) => ({
    slug: c.slug,
    name: c.name,
    description: c.description,
    icon: c.icon,
    gradient: c.gradient,
  }));
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const c = await prisma.category.findUnique({ where: { slug } });
  return c
    ? { slug: c.slug, name: c.name, description: c.description, icon: c.icon, gradient: c.gradient }
    : null;
}

export async function countByCategory(slug: string): Promise<number> {
  return prisma.product.count({ where: { categoryId: slug, deletedAt: null } });
}

export async function getCategoriesWithCounts(): Promise<(Category & { count: number })[]> {
  const cats = await prisma.category.findMany({ orderBy: { createdAt: "asc" } });
  const counts = await prisma.product.groupBy({
    by: ["categoryId"],
    where: { deletedAt: null },
    _count: { _all: true },
  });
  const map = new Map(counts.map((c) => [c.categoryId, c._count._all]));
  return cats.map((c) => ({
    slug: c.slug,
    name: c.name,
    description: c.description,
    icon: c.icon,
    gradient: c.gradient,
    count: map.get(c.slug) ?? 0,
  }));
}

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

/**
 * Whether direct-sales (in-house checkout) is switched on. Default OFF — the
 * site stays a pure affiliate marketplace until an admin enables it AND a
 * payment provider is configured (see docs/COMMERCE.md).
 */
export async function isCommerceEnabled(): Promise<boolean> {
  const row = await prisma.setting.findUnique({ where: { key: COMMERCE_FLAG } });
  return row?.value === "1";
}

function toOrder(row: {
  id: string;
  number: string;
  status: string;
  customerName: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  province: string | null;
  postalCode: string | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  shippingCourier: string | null;
  trackingNumber: string | null;
  note: string | null;
  createdAt: Date;
  items: { productId: string | null; name: string; price: number; qty: number }[];
}): Order {
  return {
    id: row.id,
    number: row.number,
    status: row.status as OrderStatus,
    customerName: row.customerName,
    email: row.email,
    phone: row.phone ?? undefined,
    address: row.address ?? undefined,
    city: row.city ?? undefined,
    province: row.province ?? undefined,
    postalCode: row.postalCode ?? undefined,
    subtotal: row.subtotal,
    shippingCost: row.shippingCost,
    total: row.total,
    shippingCourier: row.shippingCourier ?? undefined,
    trackingNumber: row.trackingNumber ?? undefined,
    note: row.note ?? undefined,
    createdAt: row.createdAt.toISOString(),
    items: row.items.map((i) => ({
      productId: i.productId ?? undefined,
      name: i.name,
      price: i.price,
      qty: i.qty,
    })),
  };
}

export async function getOrders(): Promise<Order[]> {
  const rows = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return rows.map(toOrder);
}

export async function getOrderById(id: string): Promise<Order | null> {
  const row = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  return row ? toOrder(row) : null;
}

export async function getApprovedReviews(productId: string) {
  return prisma.review.findMany({
    where: { productId, approved: true },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
}

export async function getBrands(): Promise<{ name: string; slug: string; count: number }[]> {
  const rows = await prisma.product.groupBy({
    by: ["brand"],
    where: { deletedAt: null },
    _count: { _all: true },
  });
  return rows
    .filter((r) => r.brand)
    .map((r) => ({ name: r.brand, slug: slugify(r.brand), count: r._count._all }))
    .sort((a, b) => b.count - a.count);
}

export async function getProductsByBrand(brandName: string): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { brand: brandName, deletedAt: null },
    include: productInclude,
  });
  return rows.map((r) => toProduct(r as unknown as ProductRow));
}

export async function getArticles(): Promise<Article[]> {
  const rows = await prisma.article.findMany({
    where: { published: true },
    include: { faqs: true, tags: true },
    orderBy: { publishedAt: "desc" },
  });
  return rows.map(toArticle);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const row = await prisma.article.findUnique({
    where: { slug },
    include: { faqs: true, tags: true },
  });
  return row ? toArticle(row) : null;
}

function toArticle(row: {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  icon: string;
  readingTime: number;
  publishedAt: Date;
  faqs: { question: string; answer: string }[];
  tags: { tag: string }[];
}): Article {
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    category: row.category,
    author: row.author,
    publishedAt: row.publishedAt.toISOString(),
    readingTime: row.readingTime,
    icon: row.icon,
    tags: row.tags.map((t) => t.tag),
    faqs: row.faqs.map((f) => ({ question: f.question, answer: f.answer })),
  };
}
