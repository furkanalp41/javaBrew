import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  tone = "primary",
}: {
  value: number; // 0..100
  className?: string;
  tone?: "primary" | "bean";
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        "h-2.5 w-full overflow-hidden rounded-full bg-surface-2 border border-border",
        className,
      )}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500",
          tone === "bean"
            ? "bg-gradient-to-r from-bean/80 to-bean"
            : "bg-gradient-to-r from-primary to-accent",
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
