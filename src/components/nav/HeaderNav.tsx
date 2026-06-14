"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { LocaleToggle } from "@/components/i18n/LocaleToggle";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { ui } from "@/lib/i18n";
import { Button, ButtonLink } from "@/components/ui/Button";
import { logoutAction } from "@/lib/actions/auth-actions";
import { cn } from "@/lib/utils";

export function HeaderNav({
  authed,
  displayName,
}: {
  authed: boolean;
  displayName?: string;
}) {
  const { t } = useLocale();
  const pathname = usePathname();

  const link = (href: string, label: string) => (
    <Link
      href={href}
      className={cn(
        "rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
        pathname?.startsWith(href)
          ? "bg-surface-2 text-foreground"
          : "text-muted hover:text-foreground",
      )}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Logo href="/" />
        <nav className="ml-2 hidden items-center gap-1 sm:flex">
          {authed && link("/learn", t(ui.roadmap))}
          {authed && link("/dashboard", t(ui.dashboard))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LocaleToggle />
          {authed ? (
            <>
              <span className="hidden max-w-[10rem] truncate text-sm text-muted md:inline">
                {displayName}
              </span>
              <form action={logoutAction}>
                <Button type="submit" variant="ghost" size="sm">
                  {t(ui.logout)}
                </Button>
              </form>
            </>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm">
                {t(ui.login)}
              </ButtonLink>
              <ButtonLink href="/register" variant="primary" size="sm">
                {t(ui.register)}
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
