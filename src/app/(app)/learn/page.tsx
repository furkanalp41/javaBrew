import Link from "next/link";
import { Check, Lock, Play } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getServerLocale } from "@/lib/locale-server";
import { MODULES, LEVELS, TOTAL_LEVELS } from "@/lib/curriculum";
import {
  getOverview,
  getCompletedLevelIds,
  getProgressMap,
  isUnlocked,
} from "@/lib/progress";
import { pick, ui } from "@/lib/i18n";
import { StatStrip } from "@/components/progress/StatStrip";
import { ModuleIcon } from "@/components/progress/ModuleIcon";
import { Progress } from "@/components/ui/Progress";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export default async function RoadmapPage() {
  const user = await requireUser();
  const userId = user.id;
  const locale = await getServerLocale();

  const [overview, completed, progress] = await Promise.all([
    getOverview(userId),
    getCompletedLevelIds(userId),
    getProgressMap(userId),
  ]);

  const continueId = Math.min(overview.highestLevel, TOTAL_LEVELS);

  return (
    <div className="space-y-8">
      {/* header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {pick(ui.roadmap, locale)}
        </h1>
        <p className="mt-1 text-muted">
          {locale === "tr"
            ? "Sıfırdan 300. seviyeye — her fincan bir adım."
            : "From zero to level 300 — every cup a step."}
        </p>
      </div>

      <StatStrip overview={overview} locale={locale} />

      {/* overall + continue */}
      <div className="card-coffee flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-semibold">{pick(ui.overallProgress, locale)}</span>
            <span className="text-subtle">
              {overview.completed}/{overview.total} · {overview.percent}%
            </span>
          </div>
          <Progress value={overview.percent} tone="bean" />
        </div>
        <ButtonLink href={`/learn/${continueId}`} variant="primary" size="lg">
          <Play className="h-4 w-4" />
          {pick(ui.continueLearning, locale)}
        </ButtonLink>
      </div>

      {/* modules */}
      <div className="space-y-6">
        {MODULES.map((m) => {
          const [a, b] = m.range;
          const total = b - a + 1;
          let done = 0;
          for (let id = a; id <= b; id++) if (completed.has(id)) done++;
          const modLevels = LEVELS.filter((l) => l.module === m.id);
          const pct = Math.round((done / total) * 100);

          return (
            <section key={m.id} className="card-coffee overflow-hidden">
              <div className="flex items-center gap-4 border-b border-border p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-accent">
                  <ModuleIcon name={m.icon} className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-bold text-subtle">
                      {String(m.order).padStart(2, "0")}
                    </span>
                    <h2 className="truncate text-lg font-bold">
                      {pick(m.title, locale)}
                    </h2>
                  </div>
                  <p className="truncate text-sm text-muted">
                    {pick(m.blurb, locale)}
                  </p>
                </div>
                <div className="hidden w-40 shrink-0 sm:block">
                  <div className="mb-1 text-right text-xs text-subtle">
                    {done}/{total}
                  </div>
                  <Progress value={pct} tone={pct === 100 ? "bean" : "primary"} />
                </div>
              </div>

              <div className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2 p-4">
                {modLevels.map((l) => {
                  const isDone = completed.has(l.id);
                  const unlocked = isUnlocked(l.id, completed);
                  const inProg =
                    !isDone && progress.get(l.id)?.status === "in_progress";

                  const chip = (
                    <div
                      className={cn(
                        "relative flex aspect-square items-center justify-center rounded-xl border text-sm font-bold transition-all",
                        isDone &&
                          "border-bean/40 bg-bean/15 text-bean hover:bg-bean/25",
                        !isDone &&
                          unlocked &&
                          "border-border-strong bg-surface-2 text-foreground hover:border-primary hover:bg-surface-3",
                        inProg && "ring-1 ring-primary/50",
                        !unlocked &&
                          "border-border bg-surface/40 text-subtle/50",
                      )}
                      title={pick(l.title, locale)}
                    >
                      {isDone ? (
                        <Check className="h-4 w-4" />
                      ) : unlocked ? (
                        l.id
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                    </div>
                  );

                  return unlocked ? (
                    <Link key={l.id} href={`/learn/${l.id}`}>
                      {chip}
                    </Link>
                  ) : (
                    <div key={l.id}>{chip}</div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
