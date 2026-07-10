/* Next.js instrumentation. `onRequestError` forwards every server-side error to
   our monitoring seam (Sentry when SENTRY_DSN is set, else console). */

export async function register(): Promise<void> {
  // Reserved for future init (e.g. Sentry.init when the SDK is added).
}

export async function onRequestError(
  error: unknown,
  request: { path?: string; method?: string },
  context: { routerKind?: string; routePath?: string },
): Promise<void> {
  const { captureException } = await import("@/lib/monitoring");
  await captureException(error, {
    path: request?.path,
    method: request?.method,
    routerKind: context?.routerKind,
    routePath: context?.routePath,
  });
}
