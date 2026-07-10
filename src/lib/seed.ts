import { prisma } from "@/lib/db";
import { products } from "@/data/products";
import { categories } from "@/data/categories";
import { articles } from "@/data/articles";
import { hashPassword } from "@/lib/password";

/** Populate (or reset) the database from the bundled mock catalog. */
export async function seedDatabase() {
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.article.deleteMany();

  for (const c of categories) {
    await prisma.category.create({
      data: {
        id: c.slug,
        slug: c.slug,
        name: c.name,
        description: c.description,
        icon: c.icon,
        gradient: c.gradient,
      },
    });
  }

  for (const p of products) {
    await prisma.product.create({
      data: {
        id: p.id,
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        categoryId: p.category,
        shortDescription: p.shortDescription,
        description: p.description,
        icon: p.icon,
        image: p.image ?? null,
        rating: p.rating,
        reviewCount: p.reviewCount,
        featured: Boolean(p.featured),
        trending: Boolean(p.trending),
        specs: { create: p.specs.map((s, i) => ({ label: s.label, value: s.value, position: i })) },
        tags: { create: p.tags.map((tag) => ({ tag })) },
        offers: {
          create: p.offers.map((o) => ({
            marketplace: o.marketplace,
            price: o.price,
            originalPrice: o.originalPrice ?? null,
            rating: o.rating ?? null,
            sold: o.sold ?? null,
            storeName: o.storeName ?? null,
            isOfficial: Boolean(o.isOfficial),
            affiliateUrl: o.affiliateUrl,
          })),
        },
      },
    });
  }

  for (const a of articles) {
    await prisma.article.create({
      data: {
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        content: a.content,
        category: a.category,
        author: a.author,
        icon: a.icon,
        readingTime: a.readingTime,
        publishedAt: new Date(a.publishedAt),
        faqs: { create: (a.faqs ?? []).map((f) => ({ question: f.question, answer: f.answer })) },
        tags: { create: a.tags.map((tag) => ({ tag })) },
      },
    });
  }

  // Admin user: ensure the single admin exists, remove any others.
  const username = process.env.ADMIN_USERNAME ?? "ikhsanabukenzie";
  const password = process.env.ADMIN_PASSWORD ?? "@Ikhsan09";
  const passwordHash = await hashPassword(password);
  await prisma.user.upsert({
    where: { username },
    create: {
      username,
      email: `${username}@geraikelistrikan.com`,
      name: username,
      role: "admin",
      passwordHash,
    },
    update: { role: "admin", passwordHash },
  });
  await prisma.user.deleteMany({ where: { username: { not: username } } });

  // Default site settings (kept if already customized via admin).
  const defaults: Record<string, string> = {
    live_active: "0",
    live_embed_url: "",
    live_watch_url: "https://shopee.co.id/geraikelistrikan",
    live_title: "Live Shopping",
    live_subtitle: "Promo & demo produk",
  };
  for (const [key, value] of Object.entries(defaults)) {
    await prisma.setting.upsert({ where: { key }, create: { key, value }, update: {} });
  }

  const [productCount, categoryCount, articleCount] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.article.count(),
  ]);
  return { productCount, categoryCount, articleCount };
}
