import type { Metadata } from "next";
import Link from "next/link";
import { PlayCircle, Video as VideoIcon } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { getProducts } from "@/lib/repo";
import { youtubeEmbed } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Video Kelistrikan — Review & Panduan Produk",
  description:
    "Kumpulan video review dan panduan produk kelistrikan: MCB, kabel, panel surya, dan lainnya. Tonton lalu bandingkan harganya.",
  path: "/video",
});

function youtubeThumb(embedUrl: string | null): string | null {
  if (!embedUrl) return null;
  const m = /\/embed\/([^?/]+)/.exec(embedUrl);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : null;
}

export default async function VideoPage() {
  const products = await getProducts();
  const withVideo = products.filter((p) => p.videoUrl);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Beranda", href: "/" }, { name: "Video" }]} />

      <header className="mt-4 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
          <VideoIcon className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Video Kelistrikan</h1>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">
            Review &amp; panduan produk dalam bentuk video — tonton, pahami, lalu bandingkan harganya
            di marketplace.
          </p>
        </div>
      </header>

      {withVideo.length === 0 ? (
        <div className="mt-10 grid place-items-center rounded-2xl border border-dashed border-border py-16 text-center">
          <PlayCircle className="h-10 w-10 text-muted-foreground" />
          <p className="mt-3 font-medium">Belum ada video</p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Tambahkan link video (YouTube/MP4) pada produk di panel admin — video akan otomatis
            tampil di sini dan di halaman produk.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {withVideo.map((p) => {
            const thumb = youtubeThumb(youtubeEmbed(p.videoUrl as string));
            return (
              <Link
                key={p.id}
                href={`/produk/${p.slug}`}
                className="group overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg"
              >
                <div className="relative aspect-video bg-secondary">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb}
                      alt={p.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-muted-foreground">
                      <VideoIcon className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute inset-0 grid place-items-center">
                    <PlayCircle className="h-12 w-12 text-white/90 drop-shadow-lg transition-transform group-hover:scale-110" />
                  </span>
                </div>
                <div className="p-4">
                  <p className="font-semibold leading-snug">{p.name}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {p.shortDescription}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
