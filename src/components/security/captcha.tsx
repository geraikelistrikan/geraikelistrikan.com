"use client";

import { useEffect, useRef } from "react";

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const RECAPTCHA_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

type WidgetApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => void;
  ready?: (cb: () => void) => void;
};

declare global {
  interface Window {
    turnstile?: WidgetApi;
    grecaptcha?: WidgetApi;
  }
}

function loadScript(src: string, id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.getElementById(id)) return resolve();
    const s = document.createElement("script");
    s.id = id;
    s.src = src;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("captcha script failed"));
    document.head.appendChild(s);
  });
}

/**
 * Human-verification widget. Renders Cloudflare Turnstile (preferred) or Google
 * reCAPTCHA based on the configured public site key; renders nothing when neither
 * is set (forms still submit — the server allows when verification is disabled).
 */
export function Captcha({ onToken }: { onToken: (token: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(onToken);
  useEffect(() => {
    cb.current = onToken;
  }, [onToken]);

  const provider: "turnstile" | "recaptcha" | null = TURNSTILE_KEY
    ? "turnstile"
    : RECAPTCHA_KEY
      ? "recaptcha"
      : null;

  useEffect(() => {
    const el = ref.current;
    if (!provider || !el || el.dataset.rendered) return;

    if (provider === "turnstile") {
      loadScript("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", "cf-turnstile-js")
        .then(() => {
          if (!window.turnstile || el.dataset.rendered) return;
          el.dataset.rendered = "1";
          window.turnstile.render(el, {
            sitekey: TURNSTILE_KEY,
            callback: (t: string) => cb.current(t),
            "error-callback": () => cb.current(""),
            "expired-callback": () => cb.current(""),
          });
        })
        .catch(() => {});
    } else {
      loadScript("https://www.google.com/recaptcha/api.js?render=explicit", "g-recaptcha-js")
        .then(() => {
          const g = window.grecaptcha;
          if (!g?.ready) return;
          g.ready(() => {
            if (el.dataset.rendered) return;
            el.dataset.rendered = "1";
            g.render(el, {
              sitekey: RECAPTCHA_KEY,
              callback: (t: string) => cb.current(t),
              "expired-callback": () => cb.current(""),
            });
          });
        })
        .catch(() => {});
    }
  }, [provider]);

  if (!provider) return null;
  return <div ref={ref} className="my-2" />;
}
