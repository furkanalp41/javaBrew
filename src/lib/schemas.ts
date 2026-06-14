import { z } from "zod";

/* ─────────────────────────  shared  ───────────────────────── */

export const BilingualSchema = z.object({
  tr: z.string(),
  en: z.string(),
});
export type Bilingual = z.infer<typeof BilingualSchema>;

export const OptionSchema = z.object({
  id: z.string(), // "a" | "b" | "c" | "d" ...
  text: BilingualSchema,
});
export type Option = z.infer<typeof OptionSchema>;

const challengeBase = {
  id: z.string(),
  prompt: BilingualSchema,
  xp: z.number().int().min(5).max(300).default(20),
  hint: BilingualSchema.optional(),
  explanation: BilingualSchema.optional(),
};

/* ─────────────────────────  challenges  ───────────────────────── */

/** Multiple choice (optionally with a code snippet shown above the options). */
export const McqSchema = z.object({
  ...challengeBase,
  type: z.literal("mcq"),
  code: z.string().optional(),
  optionsMono: z.boolean().optional(), // render options in monospace (code)
  options: z.array(OptionSchema).min(2),
  correctOptionId: z.string(),
});

/** "What does this print?" — exact stdout match (compared trimmed). */
export const PredictOutputSchema = z.object({
  ...challengeBase,
  type: z.literal("predictOutput"),
  code: z.string(),
  expected: z.string(),
});

/** Fix-the-bug — pick the corrected version among code options. */
export const FixBugSchema = z.object({
  ...challengeBase,
  type: z.literal("fixBug"),
  code: z.string(), // the buggy snippet
  options: z.array(OptionSchema).min(2), // candidate fixes (usually code)
  correctOptionId: z.string(),
});

/**
 * Fill in the blanks. `code` contains blank tokens `{{0}}`, `{{1}}`, … which the
 * UI turns into inline inputs. Each blank lists accepted answers (case-sensitive,
 * compared trimmed).
 */
export const FillBlankSchema = z.object({
  ...challengeBase,
  type: z.literal("fillBlank"),
  code: z.string(),
  blanks: z
    .array(
      z.object({
        accepted: z.array(z.string()).min(1),
        width: z.number().int().optional(),
      }),
    )
    .min(1),
});

/** Re-order shuffled lines into a correct sequence. */
export const OrderLinesSchema = z.object({
  ...challengeBase,
  type: z.literal("orderLines"),
  lines: z
    .array(z.object({ id: z.string(), text: z.string() }))
    .min(2),
  correctOrder: z.array(z.string()).min(2), // line ids in correct order
});

/**
 * Write & run real Java. The runner compiles `<entryClass>.java` (the learner's
 * code) together with the hidden JUnit 5 test and reports per-test results.
 */
export const CodeChallengeSchema = z.object({
  ...challengeBase,
  type: z.literal("code"),
  entryClass: z.string().default("Solution"),
  starter: z.string(),
  solution: z.string(), // reference solution (hidden; used for verification)
  testClass: z.string().default("SolutionTest"),
  testSource: z.string(), // JUnit 5 test class source
});

export const ChallengeSchema = z.discriminatedUnion("type", [
  McqSchema,
  PredictOutputSchema,
  FixBugSchema,
  FillBlankSchema,
  OrderLinesSchema,
  CodeChallengeSchema,
]);
export type Challenge = z.infer<typeof ChallengeSchema>;
export type ChallengeType = Challenge["type"];

/* ─────────────────────────  lesson content  ───────────────────────── */

export const SectionSchema = z.object({
  heading: BilingualSchema,
  /** Markdown body. May contain fenced ```java code blocks, lists, tables, and
   *  callout blockquotes: `> [!tip]`, `> [!warn]`, `> [!note]`, `> [!ej 11]`. */
  body: BilingualSchema,
});
export type Section = z.infer<typeof SectionSchema>;

/** The authored part of a level (lives in /content/level<id>.json). */
export const LevelContentSchema = z.object({
  id: z.number().int().min(1).max(300),
  objectives: z.array(BilingualSchema).default([]),
  sections: z.array(SectionSchema).min(1),
  challenges: z.array(ChallengeSchema).default([]),
  xpReward: z.number().int().min(10).max(500).default(50),
});
export type LevelContent = z.infer<typeof LevelContentSchema>;

/* ─────────────────────────  curriculum meta  ───────────────────────── */

export const DIFFICULTIES = [
  "intro",
  "easy",
  "medium",
  "hard",
  "expert",
] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export type LevelMeta = {
  id: number;
  module: string; // module id
  slug: string;
  title: Bilingual;
  summary: Bilingual;
  difficulty: Difficulty;
  estMinutes: number;
  ejItems: number[]; // Effective Java item references
};

export type ModuleMeta = {
  id: string;
  order: number;
  title: Bilingual;
  blurb: Bilingual;
  icon: string; // lucide icon name
  range: [number, number]; // inclusive level id range
};

/** Full level = curriculum meta + authored content. */
export type FullLevel = LevelMeta & {
  content: LevelContent | null;
};
