import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Makes Cloudflare bindings (D1, R2, …) available via getCloudflareContext()
// during `next dev`. No-op for the production build.
initOpenNextCloudflareForDev();

/**
 * Content Security Policy. Pragmatic but reasonably strict:
 * - allows YouTube/TikTok live embeds, https images (marketplace CDNs), data URIs
 * - see docs/SECURITY.md for hardening with per-request nonces.
 */
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://challenges.cloudflare.com https://www.google.com https://www.gstatic.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' https: blob:",
  "font-src 'self' data:",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://www.tiktok.com https://challenges.cloudflare.com https://www.google.com",
  "connect-src 'self' https:",
  "form-action 'self' https:",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  // Required by OpenNext (we run `next build --webpack` ourselves, then bundle
  // with `opennextjs-cloudflare build --skipBuild`, so the standalone server
  // output must be produced by our build). Build-only; no effect on `next dev`.
  output: "standalone",
  // Next's file tracing follows the `node` condition and only copies Prisma's
  // native library engine into the standalone output. On Cloudflare we need the
  // WASM engine instead (see scripts/patch-prisma-conditions.mjs), so force-trace
  // its files into the build so OpenNext bundles them.
  outputFileTracingIncludes: {
    "/**": [
      "./node_modules/.prisma/client/wasm.js",
      "./node_modules/.prisma/client/query_engine_bg.js",
      "./node_modules/.prisma/client/query_engine_bg.wasm",
      "./node_modules/.prisma/client/wasm-worker-loader.mjs",
      "./node_modules/.prisma/client/wasm-edge-light-loader.mjs",
      "./node_modules/@prisma/client/runtime/wasm-engine-edge.js",
    ],
  },
  poweredByHeader: false,
  reactStrictMode: true,
  // Allow product photo uploads through server actions (default is 1MB).
  experimental: { serverActions: { bodySizeLimit: "12mb" } },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "cf.shopee.co.id" },
      { protocol: "https", hostname: "images.tokopedia.net" },
      { protocol: "https", hostname: "**.tiktokcdn.com" },
      { protocol: "https", hostname: "s0.bukalapak.com" },
    ],
  },
  // NOTE: HTTP→HTTPS enforcement is done at the Cloudflare edge ("Always Use
  // HTTPS" in the dashboard), NOT in-app. On Workers custom domains the request
  // the worker sees is already terminated at the edge and x-forwarded-proto is
  // unreliable, so an in-app redirect loops. HSTS (below) covers repeat visits.
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
