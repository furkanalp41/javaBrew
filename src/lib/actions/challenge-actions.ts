"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { getChallenge } from "@/lib/content";
import { gradeChallenge, type InteractiveAnswer } from "@/lib/grading";
import {
  recordSuccessfulChallenge,
  recordFailedChallenge,
  type SuccessSummary,
} from "@/lib/progress";
import { runJava, type RunResponse } from "@/lib/runner";
import type { Bilingual } from "@/lib/schemas";

export type InteractiveResult =
  | { ok: false; reason: "auth" | "notfound" | "wrongtype" }
  | {
      ok: true;
      correct: boolean;
      explanation: Bilingual | null;
      summary: SuccessSummary | null;
    };

export async function gradeInteractiveAction(
  levelId: number,
  challengeId: string,
  answer: InteractiveAnswer,
): Promise<InteractiveResult> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { ok: false, reason: "auth" };

  const challenge = await getChallenge(levelId, challengeId);
  if (!challenge) return { ok: false, reason: "notfound" };
  if (challenge.type === "code") return { ok: false, reason: "wrongtype" };

  const { correct } = gradeChallenge(challenge, answer);

  let summary: SuccessSummary | null = null;
  if (correct) {
    summary = await recordSuccessfulChallenge(userId, levelId, challenge);
  } else {
    await recordFailedChallenge(userId, levelId, challengeId);
  }

  if (correct) {
    revalidatePath("/learn");
    revalidatePath("/dashboard");
  }

  return {
    ok: true,
    correct,
    explanation: challenge.explanation ?? null,
    summary,
  };
}

export type CodeResult =
  | { ok: false; reason: "auth" | "notfound" | "wrongtype" }
  | {
      ok: true;
      run: RunResponse;
      passed: boolean;
      explanation: Bilingual | null;
      summary: SuccessSummary | null;
    };

export async function runCodeAction(
  levelId: number,
  challengeId: string,
  code: string,
): Promise<CodeResult> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { ok: false, reason: "auth" };

  const challenge = await getChallenge(levelId, challengeId);
  if (!challenge) return { ok: false, reason: "notfound" };
  if (challenge.type !== "code") return { ok: false, reason: "wrongtype" };

  const run = await runJava({
    mode: "junit",
    testClass: challenge.testClass,
    files: [
      { name: `${challenge.entryClass}.java`, content: code },
      { name: `${challenge.testClass}.java`, content: challenge.testSource },
    ],
  });

  const passed =
    run.ok &&
    !run.compileError &&
    !!run.tests &&
    run.tests.length > 0 &&
    run.tests.every((t) => t.passed);

  let summary: SuccessSummary | null = null;
  if (passed) {
    summary = await recordSuccessfulChallenge(userId, levelId, challenge, {
      code,
    });
    revalidatePath("/learn");
    revalidatePath("/dashboard");
  } else {
    await recordFailedChallenge(userId, levelId, challengeId, { code });
  }

  return {
    ok: true,
    run,
    passed,
    explanation: challenge.explanation ?? null,
    summary,
  };
}
