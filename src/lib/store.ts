"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/* ---------------------------------------------------------------------------
   Client-side persisted state (localStorage): wishlist, shopping list, and
   recently-viewed products. No server/account required for the demo.
   --------------------------------------------------------------------------- */

interface ShoppingItem {
  productId: string;
  qty: number;
}

interface StoreState {
  wishlist: string[];
  shoppingList: ShoppingItem[];
  recentlyViewed: string[];

  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;

  addToShoppingList: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  removeFromShoppingList: (id: string) => void;
  clearShoppingList: () => void;

  pushRecentlyViewed: (id: string) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      shoppingList: [],
      recentlyViewed: [],

      toggleWishlist: (id) =>
        set((s) => ({
          wishlist: s.wishlist.includes(id)
            ? s.wishlist.filter((x) => x !== id)
            : [...s.wishlist, id],
        })),
      isWishlisted: (id) => get().wishlist.includes(id),

      addToShoppingList: (id, qty = 1) =>
        set((s) => {
          const existing = s.shoppingList.find((i) => i.productId === id);
          if (existing) {
            return {
              shoppingList: s.shoppingList.map((i) =>
                i.productId === id ? { ...i, qty: i.qty + qty } : i,
              ),
            };
          }
          return { shoppingList: [...s.shoppingList, { productId: id, qty }] };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          shoppingList: s.shoppingList
            .map((i) => (i.productId === id ? { ...i, qty: Math.max(0, qty) } : i))
            .filter((i) => i.qty > 0),
        })),
      removeFromShoppingList: (id) =>
        set((s) => ({ shoppingList: s.shoppingList.filter((i) => i.productId !== id) })),
      clearShoppingList: () => set({ shoppingList: [] }),

      pushRecentlyViewed: (id) =>
        set((s) => ({
          recentlyViewed: [id, ...s.recentlyViewed.filter((x) => x !== id)].slice(0, 8),
        })),
    }),
    { name: "gerai-kelistrikan-store" },
  ),
);

/** Avoid hydration mismatch: returns true only after client mount. */
import { useSyncExternalStore } from "react";
const subscribeNoop = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}
