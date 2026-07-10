"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/** "Pasang Aplikasi" button — appears when the browser offers PWA install
    (Chrome/Edge/Android). Hidden once installed or when unsupported (e.g. iOS,
    where users use Share → Add to Home Screen). */
export function InstallButton({ className = "" }: { className?: string }) {
  const [deferred, setDeferred] = useState<InstallPromptEvent | null>(null);
  // Lazy init avoids setState-in-effect; output is null pre-mount either way.
  const [installed, setInstalled] = useState(
    () => typeof window !== "undefined" && !!window.matchMedia?.("(display-mode: standalone)")?.matches,
  );

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || !deferred) return null;

  async function install() {
    const e = deferred;
    if (!e) return;
    await e.prompt();
    await e.userChoice.catch(() => {});
    setDeferred(null);
  }

  return (
    <button
      onClick={install}
      className={`inline-flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/15 ${className}`}
    >
      <Download className="h-4 w-4" /> Pasang Aplikasi
    </button>
  );
}
