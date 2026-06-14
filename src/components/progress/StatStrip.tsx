import { Flame, Trophy, Layers } from "lucide-react";
import { pick, ui, type Locale } from "@/lib/i18n";
import type { Overview } from "@/lib/progress";

export function StatStrip({
  overview,
  locale,
}: {
  overview: Overview;
  locale: Locale;
}) {
  const stat = (
    icon: React.ReactNode,
    label: string,
    value: React.ReactNode,
  ) => (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2 px-4 py-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-3 text-accent">
        {icon}
      </div>
      <div>
        <p className="text-xs text-subtle">{label}</p>
        <p className="text-lg font-bold leading-tight text-foreground">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stat(
        <Layers className="h-5 w-5" />,
        pick(ui.levelReached, locale),
        <>
          {overview.highestLevel}
          <span className="text-sm font-normal text-subtle">
            /{overview.total}
          </span>
        </>,
      )}
      {stat(
        <span className="text-xl">{overview.rank.icon}</span>,
        pick(ui.rank, locale),
        pick(overview.rank.name, locale),
      )}
      {stat(
        <span className="text-xl">🫘</span>,
        pick(ui.beans, locale),
        overview.beans.toLocaleString(),
      )}
      {stat(
        <Flame className="h-5 w-5" />,
        pick(ui.streak, locale),
        `${overview.streak} 🔥`,
      )}
    </div>
  );
}
