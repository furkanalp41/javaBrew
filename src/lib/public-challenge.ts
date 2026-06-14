import type { Bilingual, Challenge } from "@/lib/schemas";

/** Client-safe challenge shape — correct answers / tests / solutions removed. */
export type PublicOption = { id: string; text: Bilingual };

export type PublicChallenge =
  | {
      id: string;
      type: "mcq";
      prompt: Bilingual;
      xp: number;
      hint?: Bilingual;
      code?: string;
      optionsMono?: boolean;
      options: PublicOption[];
    }
  | {
      id: string;
      type: "fixBug";
      prompt: Bilingual;
      xp: number;
      hint?: Bilingual;
      code: string;
      options: PublicOption[];
    }
  | {
      id: string;
      type: "predictOutput";
      prompt: Bilingual;
      xp: number;
      hint?: Bilingual;
      code: string;
    }
  | {
      id: string;
      type: "fillBlank";
      prompt: Bilingual;
      xp: number;
      hint?: Bilingual;
      code: string;
      blanks: { width?: number }[];
    }
  | {
      id: string;
      type: "orderLines";
      prompt: Bilingual;
      xp: number;
      hint?: Bilingual;
      lines: { id: string; text: string }[];
    }
  | {
      id: string;
      type: "code";
      prompt: Bilingual;
      xp: number;
      hint?: Bilingual;
      entryClass: string;
      starter: string;
    };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function toPublicChallenge(c: Challenge): PublicChallenge {
  switch (c.type) {
    case "mcq":
      return {
        id: c.id,
        type: "mcq",
        prompt: c.prompt,
        xp: c.xp,
        hint: c.hint,
        code: c.code,
        optionsMono: c.optionsMono,
        options: c.options.map((o) => ({ id: o.id, text: o.text })),
      };
    case "fixBug":
      return {
        id: c.id,
        type: "fixBug",
        prompt: c.prompt,
        xp: c.xp,
        hint: c.hint,
        code: c.code,
        options: c.options.map((o) => ({ id: o.id, text: o.text })),
      };
    case "predictOutput":
      return {
        id: c.id,
        type: "predictOutput",
        prompt: c.prompt,
        xp: c.xp,
        hint: c.hint,
        code: c.code,
      };
    case "fillBlank":
      return {
        id: c.id,
        type: "fillBlank",
        prompt: c.prompt,
        xp: c.xp,
        hint: c.hint,
        code: c.code,
        blanks: c.blanks.map((b) => ({ width: b.width })),
      };
    case "orderLines": {
      let lines = shuffle(c.lines);
      if (lines.map((l) => l.id).join("|") === c.correctOrder.join("|")) {
        lines = shuffle(lines);
      }
      return {
        id: c.id,
        type: "orderLines",
        prompt: c.prompt,
        xp: c.xp,
        hint: c.hint,
        lines,
      };
    }
    case "code":
      return {
        id: c.id,
        type: "code",
        prompt: c.prompt,
        xp: c.xp,
        hint: c.hint,
        entryClass: c.entryClass,
        starter: c.starter,
      };
  }
}
