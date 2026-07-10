"use client";

import { Heart } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  className,
}: {
  productId: string;
  className?: string;
}) {
  const wishlist = useStore((s) => s.wishlist);
  const toggle = useStore((s) => s.toggleWishlist);
  const active = wishlist.includes(productId);

  return (
    <button
      onClick={() => toggle(productId)}
      aria-label={active ? "Hapus dari wishlist" : "Tambah ke wishlist"}
      aria-pressed={active}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background/80 backdrop-blur transition-colors hover:bg-background",
        className,
      )}
    >
      <Heart className={cn("h-4 w-4", active ? "fill-red-500 text-red-500" : "text-foreground")} />
    </button>
  );
}
