import { ExternalLink, Play, Radio } from "lucide-react";
import { getSettings } from "@/lib/repo";

/** Normalize common YouTube watch URLs to an embeddable URL. */
function toEmbed(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    }
    if (u.hostname === "youtu.be") return `https://www.youtube.com/embed${u.pathname}`;
    return url;
  } catch {
    return url;
  }
}

/**
 * Live commerce area, configurable from the admin panel (/admin/pengaturan).
 * When active with an embed URL, shows the player; otherwise a branded placeholder.
 */
export async function LiveStream() {
  const s = await getSettings().catch(() => ({}) as Record<string, string>);
  const active = s.live_active === "1";
  const embed = s.live_embed_url ? toEmbed(s.live_embed_url) : "";
  const watch = s.live_watch_url ?? "";
  const title = s.live_title || "Live Shopping";
  const subtitle = s.live_subtitle || "Promo & demo produk";

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-primary/10">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="flex items-center gap-2 text-sm font-semibold">
          {active && (
            <span className="relative flex h-2.5 w-2.5">
              <span className="live-dot absolute inline-flex h-full w-full rounded-full bg-red-500" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
            </span>
          )}
          {title}
        </span>
        <span className="text-xs text-muted-foreground">{subtitle}</span>
      </div>

      <div className="relative aspect-video bg-gradient-to-br from-primary/15 via-card to-accent/10">
        {active && embed ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={embed}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <div className="absolute inset-0 bg-grid opacity-30" />
            <div className="relative text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/40">
                <Play className="h-7 w-7" fill="currentColor" />
              </span>
              <p className="mt-3 font-semibold">
                {active ? "Sedang tayang" : "Live Shopping segera tayang"}
              </p>
              <p className="text-sm text-muted-foreground">Demo instalasi & flash sale produk</p>
            </div>
          </div>
        )}
        {active && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-md bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
            <Radio className="h-3 w-3" /> LIVE
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
        <span className="text-muted-foreground">Tonton di marketplace mitra</span>
        {watch && (
          <a
            href={watch}
            target="_blank"
            rel="nofollow sponsored noopener"
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            Tonton sekarang <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}
