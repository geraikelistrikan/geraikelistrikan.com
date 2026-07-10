/* Back-compat shim. Verification now lives in `@/lib/captcha` (supports
   Cloudflare Turnstile + Google reCAPTCHA). Existing imports keep working. */

export { verifyCaptcha as verifyRecaptcha, verifyCaptcha, captchaProvider } from "@/lib/captcha";
