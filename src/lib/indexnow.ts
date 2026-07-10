import { siteConfig } from "@/config/site";

/* IndexNow — instantly notify Bing, Yandex, Seznam, Naver (one POST reaches all)
   of new/updated URLs. No-op unless INDEXNOW_KEY is set.

   NOTE: Google's sitemap "ping" endpoint was retired in 2023 and Google does NOT
   support IndexNow — submit the sitemap once in Google Search Console instead. */

const ENDPOINT = "https://api.indexnow.org/indexnow";

export async function pingIndexNow(paths: string[]): Promise<void> {
  const key = process.env.INDEXNOW_KEY;
  if (!key || paths.length === 0) return;
  try {
    const host = new URL(siteConfig.url).host;
    const urlList = paths.map((p) => (p.startsWith("http") ? p : `${siteConfig.url}${p}`));
    await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation: `${siteConfig.url}/api/indexnow-key`, urlList }),
      cache: "no-store",
    });
  } catch {
    // best-effort — never block the admin action
  }
}
