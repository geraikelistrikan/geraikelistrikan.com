/* Lightweight error monitoring. When SENTRY_DSN is set, errors are sent to
   Sentry via its envelope HTTP endpoint (no SDK dependency); otherwise they are
   logged to the server console. For full features (source maps, tracing,
   releases) you can later install `@sentry/nextjs` and swap captureException to
   call Sentry.captureException — call sites stay the same. */

function parseDsn(dsn: string) {
  // https://<publicKey>@<host>/<optional-path>/<projectId>
  const m = /^https:\/\/([^@]+)@([^/]+)\/(.+)$/.exec(dsn.trim());
  if (!m) return null;
  const [, key, host, rest] = m;
  const segments = rest.split("/").filter(Boolean);
  const projectId = segments.pop();
  if (!projectId) return null;
  const prefix = segments.length ? `/${segments.join("/")}` : "";
  const ingest = `https://${host}${prefix}/api/${projectId}/envelope/?sentry_key=${key}&sentry_version=7`;
  return { ingest };
}

function eventId(): string {
  const uuid = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}${Math.random()}`;
  return uuid.replace(/-/g, "").slice(0, 32).padEnd(32, "0");
}

/** Report an error. Safe to call from anywhere; never throws. */
export async function captureException(
  error: unknown,
  context?: Record<string, unknown>,
): Promise<void> {
  const err = error instanceof Error ? error : new Error(String(error));
  const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) {
    console.error("[error]", err.message, context ?? "");
    return;
  }
  const parsed = parseDsn(dsn);
  if (!parsed) {
    console.error("[error]", err.message);
    return;
  }
  try {
    const id = eventId();
    const sentAt = new Date().toISOString();
    const event = {
      event_id: id,
      timestamp: Date.now() / 1000,
      platform: "node",
      level: "error",
      environment: process.env.NODE_ENV ?? "production",
      exception: { values: [{ type: err.name, value: err.message }] },
      extra: { stack: err.stack, ...context },
    };
    const body = [
      JSON.stringify({ event_id: id, sent_at: sentAt }),
      JSON.stringify({ type: "event" }),
      JSON.stringify(event),
    ].join("\n");
    await fetch(parsed.ingest, {
      method: "POST",
      headers: { "Content-Type": "application/x-sentry-envelope" },
      body,
      cache: "no-store",
    });
  } catch {
    console.error("[error:capture-failed]", err.message);
  }
}

/** Report a non-error message (e.g. a warning worth tracking). */
export async function captureMessage(message: string, context?: Record<string, unknown>): Promise<void> {
  return captureException(new Error(message), context);
}
