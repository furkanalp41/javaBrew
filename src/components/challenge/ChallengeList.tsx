"use client";

import { useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { ui } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/Button";
import { InteractiveChallenge } from "@/components/challenge/InteractiveChallenge";
import { CodeChallenge } from "@/components/challenge/CodeChallenge";
import type { PublicChallenge } from "@/lib/public-challenge";
import type { SuccessSummary } from "@/lib/progress";

export function ChallengeList({
  challenges,
  levelId,
  initialSolvedIds,
  nextLevelId,
}: {
  challenges: PublicChallenge[];
  levelId: number;
  initialSolvedIds: string[];
  nextLevelId: number | null;
}) {
  const { t } = useLocale();
  const [solved, setSolved] = useState<Set<string>>(
    new Set(initialSolvedIds),
  );

  function handleSolved(id: string) {
    setSolved((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }

  const allSolved =
    challenges.length > 0 && challenges.every((c) => solved.has(c.id));

  return (
    <div className="space-y-5">
      {challenges.map((c, i) =>
        c.type === "code" ? (
          <CodeChallenge
            key={c.id}
            challenge={c}
            levelId={levelId}
            index={i}
            total={challenges.length}
            initiallySolved={solved.has(c.id)}
            onSolved={handleSolved}
          />
        ) : (
          <InteractiveChallenge
            key={c.id}
            challenge={c}
            levelId={levelId}
            index={i}
            total={challenges.length}
            initiallySolved={solved.has(c.id)}
            onSolved={handleSolved}
          />
        ),
      )}

      {allSolved && (
        <div className="card-coffee border-bean/40 p-6 text-center">
          <p className="text-3xl">🎉☕</p>
          <p className="mt-2 text-lg font-bold text-bean">
            {t(ui.levelComplete)}
          </p>
          <p className="mt-1 text-sm text-muted">{t(ui.allChallengesDone)}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/learn" variant="outline">
              {t(ui.backToRoadmap)}
            </ButtonLink>
            {nextLevelId && (
              <ButtonLink href={`/learn/${nextLevelId}`} variant="primary">
                {t(ui.nextLevel)} →
              </ButtonLink>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
