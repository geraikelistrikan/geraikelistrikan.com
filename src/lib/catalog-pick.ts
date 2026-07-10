/* Small shared helpers to resolve catalog products by category — used by the
   SLO/PLN assistants (the Project Builder has its own internal copy). */

import type { Product } from "@/types";

export function lowestPrice(p: Product): number {
  const inStock = p.offers.filter((o) => o.inStock !== false).map((o) => o.price);
  const pool = inStock.length ? inStock : p.offers.map((o) => o.price);
  return pool.length ? Math.min(...pool) : 0;
}

/** Cheapest products in a category, optionally filtered by a name/tag regex. */
export function byCategory(
  products: Product[],
  category: string,
  opts?: { match?: RegExp; limit?: number },
): Product[] {
  let pool = products.filter((p) => p.category === category);
  if (opts?.match) {
    const m = pool.filter((p) => opts.match!.test(`${p.name} ${p.tags.join(" ")}`.toLowerCase()));
    if (m.length) pool = m;
  }
  pool = [...pool].sort((a, b) => lowestPrice(a) - lowestPrice(b));
  return opts?.limit ? pool.slice(0, opts.limit) : pool;
}
