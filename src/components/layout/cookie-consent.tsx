"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

function loadGA(id: string) {
  if (document.getElementById("ga-script")) return;
  const s = document.createElement("script");
  s.id = "ga-script";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(s);
  const inline = document.createElement("script");
  inline.innerHTML = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`;
  document.head.appendChild(inline);
}

const subscribeNoop = () => () => {};
function readConsent(): string | null {
  try {
    return localStorage.getItem("gk_consent");
  } catch {
    return null;
  }
}

export function CookieConsent() {
  // Server/initial snapshot "dismissed" → render nothing during SSR + hydration.
  const stored = useSyncExternalStore(subscribeNoop, readConsent, () => "dismissed");
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (stored === "accepted" && GA_ID) loadGA(GA_ID);
  }, [stored]);

  function decide(value: "accepted" | "rejected") {
    try {
      localStorage.setItem("gk_consent", value);
    } catch {}
    setDismissed(true);
    if (value === "accepted" && GA_ID) loadGA(GA_ID);
  }

  if (dismissed || stored) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border border-border bg-card p-4 shadow-2xl sm:flex sm:items-center sm:gap-4">
      <p className="text-sm text-muted-foreground">
        Kami menggunakan cookie untuk analitik dan meningkatkan pengalaman Anda. Lihat{" "}
        <Link href="/privasi" className="font-medium text-primary hover:underline">
          Kebijakan Privasi
        </Link>
        .
      </p>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <button
          onClick={() => decide("rejected")}
          className="h-9 rounded-lg border border-border px-4 text-sm hover:bg-secondary"
        >
          Tolak
        </button>
        <button
          onClick={() => decide("accepted")}
          className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Terima
        </button>
      </div>
    </div>
  );
}
