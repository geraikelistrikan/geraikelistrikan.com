import {
  ShieldCheck,
  Cable,
  ToggleRight,
  Sun,
  Lightbulb,
  Package,
  Gauge,
  BatteryCharging,
  Plug,
  PlugZap,
  Zap,
  Power,
  Anchor,
  Cpu,
  House,
  Factory,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

/** Curated, tree-shakeable icon map. Falls back to Zap for unknown names. */
const map: Record<string, LucideIcon> = {
  ShieldCheck,
  Cable,
  ToggleRight,
  Sun,
  Lightbulb,
  Package,
  Gauge,
  BatteryCharging,
  Plug,
  PlugZap,
  Zap,
  Power,
  Anchor,
  Cpu,
  House,
  Factory,
};

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = map[name] ?? Zap;
  return <Cmp {...props} />;
}
