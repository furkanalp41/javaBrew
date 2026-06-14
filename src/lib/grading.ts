import type { Challenge } from "@/lib/schemas";

/** Normalize program output / text for comparison (line-trim + unify newlines). */
export function normalizeOutput(s: string): string {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/g, ""))
    .join("\n")
    .trim();
}

export type InteractiveAnswer =
  | { kind: "option"; optionId: string }
  | { kind: "text"; text: string }
  | { kind: "blanks"; values: string[] }
  | { kind: "order"; order: string[] };

export type GradeResult = {
  correct: boolean;
};

/**
 * Grade a non-code challenge against the learner's answer. Pure + server-side so
 * answers can't be spoofed by the client. Code challenges are graded by the
 * Java runner, not here.
 */
export function gradeChallenge(
  challenge: Challenge,
  answer: InteractiveAnswer,
): GradeResult {
  switch (challenge.type) {
    case "mcq":
    case "fixBug":
      return {
        correct:
          answer.kind === "option" &&
          answer.optionId === challenge.correctOptionId,
      };

    case "predictOutput":
      return {
        correct:
          answer.kind === "text" &&
          normalizeOutput(answer.text) === normalizeOutput(challenge.expected),
      };

    case "fillBlank": {
      if (answer.kind !== "blanks") return { correct: false };
      if (answer.values.length !== challenge.blanks.length)
        return { correct: false };
      const correct = challenge.blanks.every((blank, i) => {
        const given = (answer.values[i] ?? "").trim();
        return blank.accepted.some((a) => a.trim() === given);
      });
      return { correct };
    }

    case "orderLines": {
      if (answer.kind !== "order") return { correct: false };
      const a = answer.order;
      const b = challenge.correctOrder;
      return { correct: a.length === b.length && a.every((x, i) => x === b[i]) };
    }

    case "code":
      // graded by the runner
      return { correct: false };
  }
}
