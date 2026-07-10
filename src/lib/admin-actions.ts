"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { seedDatabase } from "@/lib/seed";
import { requireAdmin, requireStaff, currentStaff } from "@/lib/admin-guard";
import { hashPassword } from "@/lib/password";
import { saveUploadedImages } from "@/lib/upload";
import { getProductById } from "@/lib/repo";
import { generateInsightAI } from "@/lib/insight";
import { pingIndexNow } from "@/lib/indexnow";
import type { MarketplaceId } from "@/types";

const MARKETPLACES: MarketplaceId[] = ["shopee", "tiktok", "tokopedia", "bukalapak"];

function str(fd: FormData, k: string) {
  return String(fd.get(k) ?? "").trim();
}
function numF(fd: FormData, k: string) {
  const n = parseFloat(String(fd.get(k) ?? ""));
  return Number.isFinite(n) ? n : 0;
}
function boolF(fd: FormData, k: string) {
  return fd.get(k) != null;
}
/** Parse an integer field; returns null when blank/invalid (for optional cols). */
function intOrNull(fd: FormData, k: string): number | null {
  const raw = String(fd.get(k) ?? "").trim();
  if (raw === "") return null;
  const n = Math.round(parseFloat(raw));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

const SALE_MODES = ["affiliate", "direct", "both"] as const;

function revalidateAll() {
  revalidatePath("/", "layout");
}

async function logAudit(action: string, detail?: string) {
  try {
    const [user, h] = await Promise.all([currentStaff(), headers()]);
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
    await prisma.auditLog.create({
      data: {
        actor: user?.username ?? user?.email ?? null,
        action,
        detail: detail ?? null,
        ip,
        userAgent: h.get("user-agent")?.slice(0, 200) || null,
        country: h.get("x-vercel-ip-country") || null, // set by Vercel edge
      },
    });
  } catch {}
}

/* --------------------------------- Products -------------------------------- */

function parseSpecs(text: string) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const idx = l.indexOf(":");
      if (idx === -1) return null;
      return { label: l.slice(0, idx).trim(), value: l.slice(idx + 1).trim() };
    })
    .filter((x): x is { label: string; value: string } => Boolean(x && x.label && x.value));
}

function parseOffers(fd: FormData) {
  const offers = [];
  for (const m of MARKETPLACES) {
    const price = Math.round(numF(fd, `price_${m}`));
    const url = str(fd, `url_${m}`);
    if (price > 0 && url) {
      const original = Math.round(numF(fd, `original_${m}`));
      offers.push({
        marketplace: m,
        price,
        originalPrice: original > 0 ? original : null,
        affiliateUrl: url,
        isOfficial: boolF(fd, `official_${m}`),
        inStock: boolF(fd, `stock_${m}`),
        rating: null as number | null,
        sold: null as number | null,
        storeName: null as string | null,
      });
    }
  }
  return offers;
}

/** Combine uploaded photo files + pasted image URLs into an ordered list. */
async function parseImages(fd: FormData): Promise<string[]> {
  const files = fd.getAll("photos").filter((f): f is File => f instanceof File);
  const uploaded = await saveUploadedImages(files);
  const urls = str(fd, "imageUrls")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => /^(https?:\/\/|\/)/.test(l));
  return [...uploaded, ...urls];
}

function productData(fd: FormData) {
  const name = str(fd, "name");
  return {
    name,
    slug: str(fd, "slug") || slugify(name),
    brand: str(fd, "brand"),
    categoryId: str(fd, "category"),
    icon: str(fd, "icon") || "Zap",
    shortDescription: str(fd, "shortDescription"),
    description: str(fd, "description"),
    rating: numF(fd, "rating"),
    reviewCount: Math.round(numF(fd, "reviewCount")),
    featured: boolF(fd, "featured"),
    trending: boolF(fd, "trending"),
    videoUrl: str(fd, "videoUrl") || null,
    // Direct-sales (dormant unless commerce is enabled)
    saleMode: (SALE_MODES as readonly string[]).includes(str(fd, "saleMode"))
      ? str(fd, "saleMode")
      : "affiliate",
    directPrice: intOrNull(fd, "directPrice"),
    stock: intOrNull(fd, "stock") ?? 0,
    weightGram: intOrNull(fd, "weightGram"),
    sku: str(fd, "sku") || null,
  };
}

/** Ensure a unique product slug, appending -2, -3, … on collision. */
async function uniqueProductSlug(base: string, excludeId?: string): Promise<string> {
  const root = base || "produk";
  let slug = root;
  let n = 1;
  // Loop until a free slug is found (bounded by data size in practice).
  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === excludeId) return slug;
    n += 1;
    slug = `${root}-${n}`;
  }
}

export async function createProduct(fd: FormData) {
  await requireStaff();
  const data = productData(fd);
  data.slug = await uniqueProductSlug(data.slug);
  const specs = parseSpecs(str(fd, "specs"));
  const tags = str(fd, "tags").split(",").map((t) => t.trim()).filter(Boolean);
  const offers = parseOffers(fd);
  const images = await parseImages(fd);
  await prisma.product.create({
    data: {
      ...data,
      image: null,
      specs: { create: specs.map((s, i) => ({ ...s, position: i })) },
      tags: { create: tags.map((tag) => ({ tag })) },
      offers: { create: offers },
      images: { create: images.map((url, i) => ({ url, position: i })) },
    },
  });
  await pingIndexNow([`/produk/${data.slug}`]);
  revalidateAll();
  redirect("/admin");
}

export async function updateProduct(id: string, fd: FormData) {
  await requireStaff();
  const data = productData(fd);
  data.slug = await uniqueProductSlug(data.slug, id);
  const specs = parseSpecs(str(fd, "specs"));
  const tags = str(fd, "tags").split(",").map((t) => t.trim()).filter(Boolean);
  const offers = parseOffers(fd);
  const images = await parseImages(fd);
  await prisma.$transaction([
    prisma.productSpec.deleteMany({ where: { productId: id } }),
    prisma.productTag.deleteMany({ where: { productId: id } }),
    prisma.priceOffer.deleteMany({ where: { productId: id } }),
    prisma.productImage.deleteMany({ where: { productId: id } }),
    prisma.product.update({
      where: { id },
      data: {
        ...data,
        specs: { create: specs.map((s, i) => ({ ...s, position: i })) },
        tags: { create: tags.map((tag) => ({ tag })) },
        offers: { create: offers },
        images: { create: images.map((url, i) => ({ url, position: i })) },
      },
    }),
  ]);
  await pingIndexNow([`/produk/${data.slug}`]);
  revalidateAll();
  redirect("/admin");
}

/** Soft delete → moves product to Trash (recoverable). */
export async function deleteProduct(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  if (id) await prisma.product.update({ where: { id }, data: { deletedAt: new Date() } });
  await logAudit("trash_product", id);
  revalidateAll();
}

/** Restore a product from Trash. */
export async function restoreProduct(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  if (id) await prisma.product.update({ where: { id }, data: { deletedAt: null } });
  await logAudit("restore_product", id);
  revalidateAll();
  redirect("/admin/trash");
}

/** Permanently delete a product (admin only). */
export async function purgeProduct(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if (id) await prisma.product.delete({ where: { id } });
  await logAudit("purge_product", id);
  revalidateAll();
  redirect("/admin/trash");
}

/** Generate (or refresh) the AI/auto review insight for a product. */
export async function generateInsight(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  const product = await getProductById(id);
  if (product) {
    const insight = await generateInsightAI(product);
    await prisma.product.update({ where: { id }, data: { aiInsight: JSON.stringify(insight) } });
    await logAudit("generate_insight", `${product.slug} (${insight.source})`);
  }
  revalidateAll();
  redirect(`/admin/produk/${id}`);
}

export async function reseedAction() {
  await requireAdmin();
  await seedDatabase();
  revalidateAll();
}

/* ----------------------------- Price freshness ----------------------------- */

/** Bulk update offer prices. One line per offer: `slug | marketplace | harga`. */
export async function bulkUpdatePrices(fd: FormData) {
  await requireStaff();
  const lines = str(fd, "rows")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  let updated = 0;
  for (const line of lines) {
    const [slug, marketplace, priceRaw] = line.split("|").map((s) => s.trim());
    const price = parseInt(priceRaw ?? "", 10);
    if (!slug || !marketplace || !(price > 0)) continue;
    const product = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
    if (!product) continue;
    // updateMany also bumps PriceOffer.updatedAt (@updatedAt) → marks them fresh.
    const res = await prisma.priceOffer.updateMany({
      where: { productId: product.id, marketplace },
      data: { price },
    });
    updated += res.count;
  }
  await logAudit("bulk_price_update", `${updated} penawaran`);
  revalidateAll();
  redirect(`/admin/harga?updated=${updated}`);
}

/** Confirm a product's prices are still valid (re-stamps freshness). */
export async function touchProductPrices(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  if (id) {
    const offers = await prisma.priceOffer.findMany({
      where: { productId: id },
      select: { id: true, price: true },
    });
    // Rewriting the same price bumps @updatedAt without changing the value.
    for (const o of offers) {
      await prisma.priceOffer.update({ where: { id: o.id }, data: { price: o.price } });
    }
    await logAudit("confirm_prices", id);
  }
  revalidateAll();
  redirect("/admin/harga?confirmed=1");
}

/* --------------------------------- Settings -------------------------------- */

const SETTING_KEYS = [
  "live_active",
  "live_embed_url",
  "live_watch_url",
  "live_title",
  "live_subtitle",
];

export async function updateSettings(fd: FormData) {
  await requireAdmin();
  for (const key of SETTING_KEYS) {
    const value = key === "live_active" ? (boolF(fd, key) ? "1" : "0") : str(fd, key);
    await prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
  }
  revalidateAll();
  redirect("/admin/pengaturan?saved=1");
}

const FOOTER_KEYS = [
  "footer_description",
  "footer_disclosure",
  "footer_email",
  "footer_copyright",
  "whatsapp_number",
  "social_youtube",
  "social_tiktok",
  "social_instagram",
  "social_shopee",
];

export async function updateFooterSettings(fd: FormData) {
  await requireAdmin();
  for (const key of FOOTER_KEYS) {
    const value = str(fd, key);
    await prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
  }
  revalidateAll();
  redirect("/admin/footer?saved=1");
}

/* -------------------------------- Categories ------------------------------- */

function categoryData(fd: FormData) {
  const name = str(fd, "name");
  return {
    slug: str(fd, "slug") || slugify(name),
    name,
    description: str(fd, "description"),
    icon: str(fd, "icon") || "Zap",
    gradient: str(fd, "gradient") || "from-blue-500/15 to-blue-500/0",
  };
}

export async function createCategory(fd: FormData) {
  await requireAdmin();
  const d = categoryData(fd);
  await prisma.category.create({ data: { id: d.slug, ...d } });
  revalidateAll();
  redirect("/admin/kategori");
}

export async function updateCategory(id: string, fd: FormData) {
  await requireAdmin();
  const d = categoryData(fd);
  // Keep slug/id stable (products reference it); update the rest.
  await prisma.category.update({
    where: { id },
    data: { name: d.name, description: d.description, icon: d.icon, gradient: d.gradient },
  });
  revalidateAll();
  redirect("/admin/kategori");
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) redirect("/admin/kategori?error=hasproducts");
  if (id) await prisma.category.delete({ where: { id } });
  revalidateAll();
}

/* --------------------------------- Articles -------------------------------- */

function parseFaqs(text: string) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const idx = l.indexOf("|");
      if (idx === -1) return null;
      return { question: l.slice(0, idx).trim(), answer: l.slice(idx + 1).trim() };
    })
    .filter((x): x is { question: string; answer: string } => Boolean(x && x.question && x.answer));
}

function articleData(fd: FormData) {
  const title = str(fd, "title");
  return {
    slug: str(fd, "slug") || slugify(title),
    title,
    excerpt: str(fd, "excerpt"),
    content: str(fd, "content"),
    category: str(fd, "category") || "Tips",
    author: str(fd, "author") || "Tim Gerai Kelistrikan",
    icon: str(fd, "icon") || "Lightbulb",
    readingTime: Math.round(numF(fd, "readingTime")) || 5,
  };
}

export async function createArticle(fd: FormData) {
  await requireAdmin();
  const d = articleData(fd);
  const tags = str(fd, "tags").split(",").map((t) => t.trim()).filter(Boolean);
  const faqs = parseFaqs(str(fd, "faqs"));
  await prisma.article.create({
    data: {
      ...d,
      publishedAt: new Date(),
      tags: { create: tags.map((tag) => ({ tag })) },
      faqs: { create: faqs },
    },
  });
  await pingIndexNow([`/blog/${d.slug}`]);
  revalidateAll();
  redirect("/admin/artikel");
}

export async function updateArticle(id: string, fd: FormData) {
  await requireAdmin();
  const d = articleData(fd);
  const tags = str(fd, "tags").split(",").map((t) => t.trim()).filter(Boolean);
  const faqs = parseFaqs(str(fd, "faqs"));
  await prisma.$transaction([
    prisma.articleTag.deleteMany({ where: { articleId: id } }),
    prisma.faq.deleteMany({ where: { articleId: id } }),
    prisma.article.update({
      where: { id },
      data: {
        ...d,
        tags: { create: tags.map((tag) => ({ tag })) },
        faqs: { create: faqs },
      },
    }),
  ]);
  await pingIndexNow([`/blog/${d.slug}`]);
  revalidateAll();
  redirect("/admin/artikel");
}

export async function deleteArticle(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if (id) await prisma.article.delete({ where: { id } });
  revalidateAll();
}

/* --------------------------------- Reviews --------------------------------- */

export async function approveReview(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  if (id) await prisma.review.update({ where: { id }, data: { approved: true } });
  revalidateAll();
}

export async function deleteReview(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  if (id) await prisma.review.delete({ where: { id } });
  revalidateAll();
}

/* ----------------------------- Bulk CSV import ----------------------------- */

/** Import products from pipe-delimited text (one product per line):
 *  nama | merk | kategori_slug | deskripsi | ikon | hShopee | uShopee | hTokopedia | uTokopedia | hTiktok | uTiktok | hBukalapak | uBukalapak
 */
export async function importProductsCsv(fd: FormData) {
  await requireStaff();
  const text = str(fd, "csv");
  const cats = new Set(
    (await prisma.category.findMany({ select: { id: true } })).map((c) => c.id),
  );
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && !l.toLowerCase().startsWith("nama"));

  let created = 0;
  for (const line of lines) {
    const col = line.split("|").map((s) => s.trim());
    const [name, brand, category, shortDesc, icon, sP, sU, tP, tU, ttP, ttU, bP, bU] = col;
    if (!name || !category || !cats.has(category)) continue;
    const offers: {
      marketplace: string;
      price: number;
      affiliateUrl: string;
      isOfficial: boolean;
      inStock: boolean;
    }[] = [];
    const add = (m: string, p?: string, u?: string) => {
      const price = parseInt(p ?? "", 10);
      if (price > 0 && u) offers.push({ marketplace: m, price, affiliateUrl: u, isOfficial: false, inStock: true });
    };
    add("shopee", sP, sU);
    add("tokopedia", tP, tU);
    add("tiktok", ttP, ttU);
    add("bukalapak", bP, bU);
    if (offers.length === 0) continue;
    try {
      await prisma.product.create({
        data: {
          name,
          slug: slugify(name),
          brand: brand ?? "",
          categoryId: category,
          shortDescription: shortDesc || name,
          description: shortDesc || name,
          icon: icon || "Zap",
          rating: 0,
          reviewCount: 0,
          offers: { create: offers },
        },
      });
      created += 1;
    } catch {
      // skip duplicate slug / invalid row
    }
  }
  await logAudit("import_products", `${created} produk`);
  revalidateAll();
  redirect(`/admin/produk/impor?done=${created}`);
}

/* --------------------------------- Users ----------------------------------- */

export async function createUser(fd: FormData) {
  await requireAdmin();
  const username = str(fd, "username").toLowerCase();
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const role = str(fd, "role") === "admin" ? "admin" : "editor";
  if (username && password) {
    const passwordHash = await hashPassword(password);
    await prisma.user.upsert({
      where: { username },
      create: {
        username,
        email: email || `${username}@geraikelistrikan.com`,
        name: username,
        role,
        passwordHash,
      },
      update: { role, passwordHash },
    });
    await logAudit("create_user", `${username} (${role})`);
  }
  revalidateAll();
  redirect("/admin/pengguna");
}

export async function deleteUser(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const me = await currentStaff();
  if (id && id !== me?.id) {
    await prisma.user.delete({ where: { id } });
    await logAudit("delete_user", id);
  }
  revalidateAll();
  redirect("/admin/pengguna");
}

/* ------------------------- Commerce (direct sales) ------------------------- */

const ORDER_STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "completed",
  "cancelled",
] as const;

/** Toggle the in-house direct-sales (checkout) flow on/off. Admin only. */
export async function setCommerceEnabled(fd: FormData) {
  await requireAdmin();
  const value = boolF(fd, "commerce_enabled") ? "1" : "0";
  await prisma.setting.upsert({
    where: { key: "commerce_enabled" },
    create: { key: "commerce_enabled", value },
    update: { value },
  });
  await logAudit("toggle_commerce", value === "1" ? "aktif" : "nonaktif");
  revalidateAll();
  redirect("/admin/pesanan?saved=1");
}

/** Update an order's fulfillment status + courier/tracking. Staff only. */
export async function updateOrderStatus(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  const status = str(fd, "status");
  if (!id || !(ORDER_STATUSES as readonly string[]).includes(status)) {
    redirect("/admin/pesanan");
  }
  await prisma.order.update({
    where: { id },
    data: {
      status,
      shippingCourier: str(fd, "shippingCourier") || null,
      trackingNumber: str(fd, "trackingNumber") || null,
    },
  });
  await logAudit("update_order", `${id} → ${status}`);
  revalidateAll();
  redirect("/admin/pesanan?saved=1");
}

/* ----------------------------- Product requests ---------------------------- */

const REQUEST_STATUSES = ["new", "reviewed", "done"] as const;

export async function updateRequestStatus(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  const status = str(fd, "status");
  if (id && (REQUEST_STATUSES as readonly string[]).includes(status)) {
    await prisma.productRequest.update({ where: { id }, data: { status } });
  }
  revalidateAll();
  redirect("/admin/permintaan");
}

export async function deleteRequest(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  if (id) await prisma.productRequest.delete({ where: { id } });
  revalidateAll();
  redirect("/admin/permintaan");
}

/* ------------------------------- Technicians ------------------------------- */

const TECH_STATUSES = ["pending", "approved", "rejected"] as const;

export async function setTechnicianStatus(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  const status = str(fd, "status");
  if (id && (TECH_STATUSES as readonly string[]).includes(status)) {
    await prisma.technician.update({ where: { id }, data: { status } });
    await logAudit("technician_status", `${id} → ${status}`);
  }
  revalidateAll();
  redirect("/admin/teknisi");
}

export async function toggleTechnicianFeatured(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  if (id) {
    const t = await prisma.technician.findUnique({ where: { id }, select: { featured: true } });
    if (t) await prisma.technician.update({ where: { id }, data: { featured: !t.featured } });
  }
  revalidateAll();
  redirect("/admin/teknisi");
}

export async function deleteTechnician(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id");
  if (id) await prisma.technician.delete({ where: { id } });
  await logAudit("technician_delete", id);
  revalidateAll();
  redirect("/admin/teknisi");
}
