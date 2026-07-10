"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Menu, Search, ShoppingCart, X, Zap } from "lucide-react";
import { mainNav, siteConfig } from "@/config/site";
import { useStore, useHydrated } from "@/lib/store";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  const wishlist = useStore((s) => s.wishlist);
  const shoppingList = useStore((s) => s.shoppingList);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="container-page flex h-16 items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5" aria-label={siteConfig.name}>
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-white shadow-sm shadow-primary/40">
            <Zap className="h-5 w-5" fill="currentColor" />
          </span>
          <span className="hidden flex-col leading-none sm:flex">
            <span className="text-sm font-extrabold tracking-tight">
              Gerai<span className="text-primary">Kelistrikan</span>
            </span>
            <span className="text-[10px] text-muted-foreground">{siteConfig.tagline}</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <form action="/produk" className="hidden lg:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                name="q"
                type="search"
                placeholder="Cari produk listrik…"
                className="h-10 w-56 rounded-lg border border-border bg-secondary/50 pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary focus:bg-background"
              />
            </div>
          </form>

          <ThemeToggle />

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-secondary"
          >
            <Heart className="h-5 w-5" />
            {hydrated && <CountBadge count={wishlist.length} />}
          </Link>

          <Link
            href="/wishlist#daftar-belanja"
            aria-label="Daftar belanja"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-secondary"
          >
            <ShoppingCart className="h-5 w-5" />
            {hydrated && <CountBadge count={shoppingList.length} />}
          </Link>

          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-secondary md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden border-t border-border md:hidden",
          open ? "max-h-96" : "max-h-0 border-t-0",
        )}
      >
        <nav className="container-page flex flex-col gap-1 py-3">
          <form action="/produk" className="mb-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                name="q"
                type="search"
                placeholder="Cari produk listrik…"
                className="h-10 w-full rounded-lg border border-border bg-secondary/50 pl-9 pr-3 text-sm outline-none focus:border-primary"
              />
            </div>
          </form>
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-secondary"
            >
              {item.title}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
