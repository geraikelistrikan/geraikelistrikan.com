import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";

/* Prisma client that works both locally and on Cloudflare Workers.
   - On Cloudflare: uses the D1 binding (env.DB) via the request context.
   - Locally (next dev / node): getCloudflareContext() throws → falls back to the
     default SQLite file connection (DATABASE_URL="file:./dev.db").
   A lazy Proxy is used so the client is created on first use (inside a request,
   where the D1 binding is available) while keeping the `prisma` singleton API,
   so no call sites need to change. */

const g = globalThis as unknown as { __prisma?: PrismaClient };

function create(): PrismaClient {
  // Use D1 only when explicitly enabled (set USE_D1="1" in wrangler.toml [vars]
  // for the Cloudflare deploy). Locally USE_D1 is unset → the SQLite file is used,
  // so normal `next dev`/`next start` keep working without a local D1 + migrations.
  if (process.env.USE_D1) {
    try {
      const env = getCloudflareContext().env as unknown as { DB?: D1Database };
      if (env?.DB) return new PrismaClient({ adapter: new PrismaD1(env.DB) });
    } catch {
      // fall through to the local SQLite file
    }
  }
  return new PrismaClient();
}

function client(): PrismaClient {
  return (g.__prisma ??= create());
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const c = client();
    const value = Reflect.get(c, prop, c);
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(c) : value;
  },
});
