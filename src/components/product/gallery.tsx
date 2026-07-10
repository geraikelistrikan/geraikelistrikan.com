"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ProductVisual } from "./product-visual";

/** Photo gallery with thumbnail switching. Falls back to the icon visual when
    a product has no photos. Uses plain <img> so any image host works. */
export function ProductGallery({ images, icon }: { images: string[]; icon: string }) {
  const [active, setActive] = useState(0);

  if (!images || images.length === 0) {
    return (
      <ProductVisual
        icon={icon}
        className="aspect-square w-full rounded-2xl border border-border"
        iconClassName="h-40 w-40"
      />
    );
  }

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[active]} alt="Foto produk" className="aspect-square w-full object-contain" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                "h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2",
                i === active ? "border-primary" : "border-border",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
