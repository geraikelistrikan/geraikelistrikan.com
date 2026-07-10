/* Unified human-verification for public forms.
   - Cloudflare Turnstile (preferred — privacy-friendly, less intrusive) when
     TURNSTILE_SECRET_KEY is set.
   - Google reCAPTCHA when RECAPTCHA_SECRET_KEY is set.
   - Neither set → returns true (allow), so forms keep working until you add keys.
   Pair with the <Captcha> client widget which sends a token to the API. */

async function verifyTurnstile(token: string, secret: string, ip?: string): Promise<boolean> {
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    const data = await res.json();
    return Boolean(data?.success);
  } catch {
    return false;
  }
}

async function verifyReCaptcha(token: string, secret: string): Promise<boolean> {
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `secret=${encodeURIComponent(secret)}&response=${encodeURIComponent(token)}`,
      cache: "no-store",
    });
    const data = await res.json();
    return Boolean(data?.success);
  } catch {
    return false;
  }
}

/** Verify a captcha token. Allows (true) when no provider is configured. */
export async function verifyCaptcha(token: string | undefined, ip?: string): Promise<boolean> {
  const turnstile = process.env.TURNSTILE_SECRET_KEY;
  const recaptcha = process.env.RECAPTCHA_SECRET_KEY;
  if (!turnstile && !recaptcha) return true; // disabled until keys are added
  if (!token) return false;
  if (turnstile) return verifyTurnstile(token, turnstile, ip);
  return verifyReCaptcha(token, recaptcha as string);
}

/** Which provider the client widget should render (driven by public site keys). */
export function captchaProvider(): "turnstile" | "recaptcha" | null {
  if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return "turnstile";
  if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) return "recaptcha";
  return null;
}
