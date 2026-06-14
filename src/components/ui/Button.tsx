import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "bean";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 ring-focus disabled:opacity-50 disabled:pointer-events-none select-none active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-foreground hover:bg-primary-hover shadow-[0_6px_20px_-8px_rgba(217,138,43,0.7)]",
  secondary: "bg-surface-2 text-foreground hover:bg-surface-3 border border-border",
  outline:
    "border border-border-strong text-foreground hover:bg-surface-2 hover:border-primary",
  ghost: "text-muted hover:text-foreground hover:bg-surface-2",
  danger: "bg-danger text-danger-foreground hover:brightness-110",
  bean: "bg-bean text-bean-foreground hover:brightness-110 shadow-[0_6px_20px_-8px_rgba(139,195,74,0.7)]",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-10 w-10",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: CommonProps & React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
