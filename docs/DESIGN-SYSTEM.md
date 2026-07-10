# Design System — Gerai Kelistrikan

Branding industri kelistrikan: **biru elektrik** (kepercayaan/teknis) + **amber** (energi/listrik).

## Token (Tailwind v4, `globals.css`)
Token semantik via CSS variables, dipetakan ke utilities lewat `@theme inline`.
Dark mode berbasis kelas (`@custom-variant dark`) + anti-flash script di layout.

| Token | Light | Peran |
|------|-------|------|
| `--primary` | biru elektrik `hsl(217 91% 53%)` | aksi utama, brand |
| `--accent` | amber `hsl(38 96% 50%)` | promosi, diskon |
| `--background` / `--foreground` | near-white / slate gelap | dasar |
| `--card`, `--muted`, `--border`, `--ring` | — | permukaan & garis |
| `--success`, `--warning`, `--destructive` | — | status |
| `--shopee` `--tiktok` `--tokopedia` `--bukalapak` | warna brand | label marketplace |

Radius via `--radius` (0.85rem) → `rounded-lg/md/sm/xl`.

## Utilities kustom
- `.container-page` — wrapper max-w-7xl + padding.
- `.text-gradient` — gradien biru→amber untuk headline.
- `.bg-grid` — pola grid halus (hero, visual produk).
- `.glow-primary`, `.live-dot` (pulse LIVE), `.animate-fade-up`, `.shimmer`.

## Komponen UI (`components/ui`)
- `Button` (+ `buttonVariants`): primary, accent, secondary, outline, ghost, destructive × sm/md/lg/icon.
- `Card`, `Badge` (default/primary/accent/success/outline/muted), `Breadcrumbs`, `SectionHeading`.
- Ikon via `components/icon.tsx` (peta lucide tree-shakeable, fallback `Zap`).

## Prinsip
- **Mobile-first**, responsif (grid 2→3→4 kolom).
- **Aksesibilitas**: `:focus-visible` ring, `aria-label` pada kontrol ikon, kontras AA.
- **Konsisten**: semua warna lewat token → light/dark otomatis, tidak ada warna hardcoded
  kecuali warna brand marketplace.
- **Visual tanpa gambar eksternal**: panel gradien + ikon → cepat, andal, tanpa broken image.
