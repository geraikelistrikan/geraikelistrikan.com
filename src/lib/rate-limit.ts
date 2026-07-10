/* Fixed-window rate limiter.
   - Default: in-memory (fine for dev / single instance).
   - Production multi-instance: set UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
     and limits are enforced in Redis (shared across all serverless instances),
     so the limit can't "leak" when Vercel scales out. Falls back to memory on
     any Redis error so requests never hard-fail. */

interface Bucket {
  count: number;
  reset: number;
}

const buckets = new Map<string, Bucket>();

export interface RateResult {
  ok: boolean;
  remaining: number;
  retryAfter: number; // seconds
}

function memoryLimit(key: string, max: number, windowMs: number): RateResult {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: max - 1, retryAfter: 0 };
  }
  if (b.count >= max) {
    return { ok: false, remaining: 0, retryAfter: Math.ceil((b.reset - now) / 1000) };
  }
  b.count += 1;
  return { ok: true, remaining: max - b.count, retryAfter: 0 };
}

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const redisEnabled = Boolean(REDIS_URL && REDIS_TOKEN);

async function redisLimit(key: string, max: number, windowMs: number): Promise<RateResult> {
  try {
    const k = `rl:${key}`;
    const res = await fetch(`${REDIS_URL}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
      // INCR the counter, set TTL only on first hit (NX), read remaining TTL.
      body: JSON.stringify([
        ["INCR", k],
        ["PEXPIRE", k, windowMs, "NX"],
        ["PTTL", k],
      ]),
      cache: "no-store",
    });
    if (!res.ok) return memoryLimit(key, max, windowMs);
    const data = (await res.json()) as { result: number }[];
    const count = Number(data?.[0]?.result ?? 0);
    if (!Number.isFinite(count) || count <= 0) return memoryLimit(key, max, windowMs);
    const ttl = Number(data?.[2]?.result ?? windowMs);
    const ok = count <= max;
    return {
      ok,
      remaining: Math.max(0, max - count),
      retryAfter: ok ? 0 : Math.ceil(Math.max(0, ttl) / 1000),
    };
  } catch {
    return memoryLimit(key, max, windowMs);
  }
}

/** Async so a Redis backend can be used transparently. Memory fallback always. */
export async function checkRateLimit(
  key: string,
  max: number,
  windowMs: number,
): Promise<RateResult> {
  return redisEnabled ? redisLimit(key, max, windowMs) : memoryLimit(key, max, windowMs);
}

/** Best-effort client IP from common proxy headers. */
export function clientIp(req: Request): string {
  const h = req.headers;
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
