import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

/** Branded gradient placeholder visual (no external images needed). */
export function ProductVisual({
  icon,
  className,
  iconClassName,
}: {
  icon: string;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden bg-gradient-to-br from-secondary via-card to-background",
        className,
      )}
    >
      <div className="absolute inset-0 bg-grid opacity-50" />
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
      <Icon
        name={icon}
        strokeWidth={1.4}
        className={cn("relative text-primary drop-shadow-sm", iconClassName)}
      />
    </div>
  );
}
