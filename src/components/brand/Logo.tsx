import { cn } from "@/lib/utils";

/** Steaming coffee cup mark — the JavaBrew identity. */
export function CoffeeMark({
  className,
  steaming = false,
}: {
  className?: string;
  steaming?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* steam */}
      <g
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="text-accent"
        opacity={steaming ? undefined : 0.9}
      >
        <path
          d="M18 11c0-2 1.6-2.6 1.6-4.6S18 3 18 3"
          className={steaming ? "animate-steam" : ""}
          style={steaming ? { animationDelay: "0s" } : undefined}
        />
        <path
          d="M24 11c0-2 1.6-2.6 1.6-4.6S24 3 24 3"
          className={steaming ? "animate-steam" : ""}
          style={steaming ? { animationDelay: "0.5s" } : undefined}
        />
        <path
          d="M30 11c0-2 1.6-2.6 1.6-4.6S30 3 30 3"
          className={steaming ? "animate-steam" : ""}
          style={steaming ? { animationDelay: "1s" } : undefined}
        />
      </g>
      {/* cup */}
      <path
        d="M8 16h28v9c0 7.2-5.6 13-12.5 13h-3C13.6 38 8 32.2 8 25v-9Z"
        className="fill-primary"
      />
      <path
        d="M8 16h28v3H8v-3Z"
        className="fill-accent"
      />
      {/* handle */}
      <path
        d="M36 19h3.5c3 0 5.5 2.5 5.5 5.6S42.5 30 39.5 30H36"
        stroke="currentColor"
        strokeWidth="3"
        className="text-primary"
      />
    </svg>
  );
}

export function Logo({
  className,
  steaming = false,
  href = "/",
}: {
  className?: string;
  steaming?: boolean;
  href?: string | null;
}) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <CoffeeMark className="h-7 w-7" steaming={steaming} />
      <span className="text-lg font-extrabold tracking-tight">
        Java<span className="text-gradient-coffee">Brew</span>
      </span>
    </span>
  );
  if (href === null) return inner;
  return (
    <a href={href} className="ring-focus rounded-lg">
      {inner}
    </a>
  );
}
