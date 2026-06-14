import { Play } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getServerLocale } from "@/lib/locale-server";
import { MODULES, TOTAL_LEVELS } from "@/lib/curriculum";
import { getOverview, getModuleProgress } from "@/lib/progress";
import { pick, ui } from "@/lib/i18n";
import { StatStrip } from "@/components/progress/StatStrip";
import { ModuleIcon } from "@/components/progress/ModuleIcon";
import { Progress } from "@/components/ui/Progress";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default async function DashboardPage() {
  const user = await requireUser();
  const userId = user.id;
  const name = user.name ?? "";
  const locale = await getServerLocale();

  const [overview, moduleProgress] = await Promise.all([
    getOverview(userId),
    getModuleProgress(userId),
  ]);

  const continueId = Math.min(overview.highestLevel, TOTAL_LEVELS);
  const toNext = overview.next
    ? overview.next.minBeans - overview.beans
    : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {locale === "tr" ? `Selam, ${name} ☕` : `Hey ${name} ☕`}
          </h1>
          <p className="mt-1 text-muted">{pick(ui.dashboard, locale)}</p>
        </div>
        <ButtonLink href={`/learn/${continueId}`} variant="primary">
          <Play className="h-4 w-4" />
          {pick(ui.continueLearning, locale)} · {pick(ui.level, locale)} {continueId}
        </ButtonLink>
      </div>

      <StatStrip overview={overview} locale={locale} />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
        {/* rank progression */}
        <Card className="p-5">
          <h2 className="mb-4 text-lg font-bold">{pick(ui.rank, locale)}</h2>
          <div className="flex items-center gap-3">
            <span className="text-3xl">{overview.rank.icon}</span>
            <div>
              <p className="text-xl font-extrabold text-foreground">
                {pick(overview.rank.name, locale)}
              </p>
              <p className="text-sm text-subtle">
                {overview.beans.toLocaleString()} 🫘
              </p>
            </div>
          </div>
          {overview.next ? (
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-muted">
                  → {pick(overview.next.name, locale)} {overview.next.icon}
                </span>
                <span className="text-subtle">
                  {toNext.toLocaleString()} 🫘
                </span>
              </div>
              <Progress value={overview.rankProgress} />
            </div>
          ) : (
            <p className="mt-5 rounded-xl border border-bean/30 bg-bean/10 p-3 text-sm font-semibold text-bean">
              {locale === "tr"
                ? "En yüksek rütbe! Usta Barista oldun. 👑"
                : "Top rank reached! You're a Master Barista. 👑"}
            </p>
          )}

          <div className="mt-6">
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="font-semibold">
                {pick(ui.overallProgress, locale)}
              </span>
              <span className="text-subtle">
                {overview.completed}/{overview.total} · {overview.percent}%
              </span>
            </div>
            <Progress value={overview.percent} tone="bean" />
          </div>
        </Card>

        {/* per-module progress */}
        <Card className="p-5">
          <h2 className="mb-4 text-lg font-bold">{pick(ui.modules, locale)}</h2>
          <div className="space-y-3">
            {MODULES.map((m) => {
              const mp = moduleProgress[m.id] ?? { completed: 0, total: 0 };
              const pct = mp.total
                ? Math.round((mp.completed / mp.total) * 100)
                : 0;
              return (
                <div key={m.id} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-2 text-accent">
                    <ModuleIcon name={m.icon} className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="truncate font-medium">
                        {pick(m.title, locale)}
                      </span>
                      <span className="shrink-0 pl-2 text-xs text-subtle">
                        {mp.completed}/{mp.total}
                      </span>
                    </div>
                    <Progress
                      value={pct}
                      tone={pct === 100 ? "bean" : "primary"}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
