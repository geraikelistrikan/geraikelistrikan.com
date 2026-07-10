import { Bot, Calculator, Scale, Store } from "lucide-react";

const items = [
  { icon: Scale, title: "Banding Harga", desc: "Harga termurah lintas marketplace" },
  { icon: Store, title: "4 Marketplace", desc: "Shopee, TikTok, Tokopedia, Bukalapak" },
  { icon: Calculator, title: "6 Kalkulator", desc: "Kabel, MCB, panel surya, & lainnya" },
  { icon: Bot, title: "Asisten AI", desc: "Rekomendasi produk otomatis" },
];

export function TrustBar() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((it) => (
        <div
          key={it.title}
          className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <it.icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{it.title}</p>
            <p className="text-xs text-muted-foreground">{it.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
