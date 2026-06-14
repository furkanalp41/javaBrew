import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Clock,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Target,
} from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getFullLevel } from "@/lib/content";
import { getModuleForLevel, TOTAL_LEVELS } from "@/lib/curriculum";
import { getServerLocale } from "@/lib/locale-server";
import {
  getCompletedLevelIds,
  isUnlocked,
  getSolvedChallengeIds,
} from "@/lib/progress";
import { toPublicChallenge } from "@/lib/public-challenge";
import { pick, ui, difficultyLabel } from "@/lib/i18n";
import { LessonBody } from "@/components/lesson/LessonBody";
import { ChallengeList } from "@/components/challenge/ChallengeList";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";

export default async function LevelPage({
  params,
}: {
  params: Promise<{ levelId: string }>;
}) {
  const { levelId } = await params;
  const id = Number(levelId);
  if (!Number.isInteger(id) || id < 1) notFound();

  const user = await requireUser();
  const userId = user.id;

  const level = await getFullLevel(id);
  if (!level) notFound();

  const locale = await getServerLocale();
  const moduleMeta = getModuleForLevel(id);
  const completed = await getCompletedLevelIds(userId);
  const unlocked = isUnlocked(id, completed);

  const prevId = id > 1 ? id - 1 : null;
  const nextId = id < TOTAL_LEVELS ? id + 1 : null;

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <Lock className="mx-auto h-10 w-10 text-subtle" />
        <h1 className="mt-4 text-xl font-bold">{pick(ui.locked, locale)}</h1>
        <p className="mt-2 text-muted">{pick(ui.lockedLevel, locale)}</p>
        <div className="mt-6 flex justify-center gap-2">
          <ButtonLink href="/learn" variant="outline">
            {pick(ui.backToRoadmap, locale)}
          </ButtonLink>
          {prevId && (
            <ButtonLink href={`/learn/${prevId}`} variant="primary">
              {pick(ui.level, locale)} {prevId}
            </ButtonLink>
          )}
        </div>
      </div>
    );
  }

  const solved = await getSolvedChallengeIds(userId, id);
  const publicChallenges =
    level.content?.challenges.map(toPublicChallenge) ?? [];
  const objectives = level.content?.objectives ?? [];
  const nextUnlocked = completed.has(id);

  return (
    <article className="mx-auto max-w-3xl">
      {/* breadcrumb */}
      <div className="mb-3 flex items-center gap-2 text-sm text-subtle">
        <Link href="/learn" className="hover:text-foreground">
          {pick(ui.roadmap, locale)}
        </Link>
        <span>/</span>
        {moduleMeta && <span>{pick(moduleMeta.title, locale)}</span>}
      </div>

      {/* header */}
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 font-mono text-lg font-bold text-accent">
          {id}
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {pick(level.title, locale)}
          </h1>
          <p className="mt-1 text-muted">{pick(level.summary, locale)}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge tone="primary">{pick(difficultyLabel[level.difficulty], locale)}</Badge>
        <Badge tone="muted">
          <Clock className="h-3.5 w-3.5" /> {level.estMinutes} {pick(ui.minutes, locale)}
        </Badge>
        {level.ejItems.map((n) => (
          <Badge key={n} tone="info">
            {pick(ui.ejItemRef, locale)} {n}
          </Badge>
        ))}
      </div>

      {/* objectives */}
      {objectives.length > 0 && (
        <div className="mt-6 card-coffee p-5">
          <p className="mb-2 flex items-center gap-2 font-bold">
            <Target className="h-4 w-4 text-accent" /> {pick(ui.objectives, locale)}
          </p>
          <ul className="space-y-1.5">
            {objectives.map((o, i) => (
              <li key={i} className="flex gap-2 text-sm text-foreground/90">
                <span className="text-bean">▸</span>
                {pick(o, locale)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* lesson */}
      <div className="mt-8">
        {level.content ? (
          <LessonBody sections={level.content.sections} locale={locale} />
        ) : (
          <div className="card-coffee p-8 text-center text-muted">
            {pick(ui.comingSoon, locale)}
          </div>
        )}
      </div>

      {/* challenges */}
      {publicChallenges.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <BookOpen className="h-5 w-5 text-accent" />
            {pick(ui.challenges, locale)}
            <span className="text-base font-normal text-subtle">
              ({publicChallenges.length})
            </span>
          </h2>
          <ChallengeList
            challenges={publicChallenges}
            levelId={id}
            initialSolvedIds={[...solved]}
            nextLevelId={nextId}
          />
        </div>
      )}

      {/* prev / next nav */}
      <nav className="mt-12 flex items-center justify-between border-t border-border pt-5">
        {prevId ? (
          <ButtonLink href={`/learn/${prevId}`} variant="ghost" size="sm">
            <ChevronLeft className="h-4 w-4" /> {pick(ui.prevLevel, locale)}
          </ButtonLink>
        ) : (
          <span />
        )}
        {nextId &&
          (nextUnlocked ? (
            <ButtonLink href={`/learn/${nextId}`} variant="ghost" size="sm">
              {pick(ui.nextLevel, locale)} <ChevronRight className="h-4 w-4" />
            </ButtonLink>
          ) : (
            <span className="inline-flex items-center gap-1 text-sm text-subtle">
              {pick(ui.nextLevel, locale)} <Lock className="h-3.5 w-3.5" />
            </span>
          ))}
      </nav>
    </article>
  );
}
