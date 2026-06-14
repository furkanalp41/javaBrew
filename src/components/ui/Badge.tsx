import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "default" | "primary" | "bean" | "muted" | "danger" | "info";

const tones: Record<Tone, string> = {
  default: "bg-surface-2 text-foreground border-border",
  primary: "bg-primary/15 text-accent border-primary/30",
  bean: "bg-bean/15 text-bean border-bean/30",
  muted: "bg-surface-2 text-subtle border-border",
  danger: "bg-danger/15 text-danger border-danger/30",
  info: "bg-info/15 text-info border-info/30",
};

export function Badge({
  tone = "default",
  className,
  ...props
}: { tone?: Tone } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
