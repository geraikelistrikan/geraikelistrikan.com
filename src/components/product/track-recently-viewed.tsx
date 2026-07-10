"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";

/** Side-effect-only component: records a product view in local state. */
export function TrackRecentlyViewed({ productId }: { productId: string }) {
  const push = useStore((s) => s.pushRecentlyViewed);
  useEffect(() => {
    push(productId);
  }, [productId, push]);
  return null;
}
