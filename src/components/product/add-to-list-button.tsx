"use client";

import { Check, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, type ButtonProps } from "@/components/ui/button";

export function AddToListButton({
  productId,
  size = "sm",
  full,
}: {
  productId: string;
  size?: ButtonProps["size"];
  full?: boolean;
}) {
  const add = useStore((s) => s.addToShoppingList);
  const inList = useStore((s) => s.shoppingList.some((i) => i.productId === productId));

  return (
    <Button
      variant={inList ? "secondary" : "primary"}
      size={size}
      onClick={() => add(productId)}
      className={full ? "w-full" : undefined}
    >
      {inList ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {inList ? "Di daftar belanja" : "Tambah ke daftar"}
    </Button>
  );
}
