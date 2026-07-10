import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { calculators } from "@/lib/calculators";
import { services } from "@/config/services";
import { getProducts, getCategories, getArticles, getBrands } from "@/lib/repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;
  const now = new Date();
  const [products, categories, articles, brands] = await Promise.all([
    getProducts(),
    getCategories(),
    getArticles(),
    getBrands(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/produk`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/kategori`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/kalkulator`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/bandingkan`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/asisten-ai`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/rekomendasi`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/jasa`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/jasa/daftar`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/slo`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/pln`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/video`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/panduan-gratis`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/request-produk`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/tentang`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/privasi`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/ketentuan`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${base}/produk/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${base}/kategori/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const calcRoutes: MetadataRoute.Sitemap = calculators.map((c) => ({
    url: `${base}/kalkulator/${c.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${base}/blog/${a.slug}`,
    lastModified: new Date(a.publishedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const brandRoutes: MetadataRoute.Sitemap = brands.map((b) => ({
    url: `${base}/merk/${b.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${base}/jasa/${s.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...productRoutes,
    ...categoryRoutes,
    ...brandRoutes,
    ...serviceRoutes,
    ...calcRoutes,
    ...articleRoutes,
  ];
}
