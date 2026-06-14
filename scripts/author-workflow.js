export const meta = {
  name: "javabrew-author",
  description:
    "Author & self-verify JavaBrew level content (bilingual TR/EN Java lessons + executable challenges)",
  phases: [
    { title: "Author", detail: "one agent per level: write JSON + verify via the Java runner" },
  ],
};

// `args` = array of level ids to author. Defaults to all of 2..300 (level 1 is the gold sample).
const ids =
  Array.isArray(args) && args.length
    ? args
    : Array.from({ length: 299 }, (_, i) => i + 2);

function prompt(id) {
  return [
    "You are an expert Java instructor and technical writer authoring ONE level of \"JavaBrew\", a bilingual (Turkish + English) Java academy that takes learners from bytecode to mastery across 300 levels. Audience: friends about to start Java internships. Be accurate, modern (Java 21), and genuinely instructive.",
    "",
    "LEVEL ID TO AUTHOR: " + id,
    "",
    "STEP 1 — Read context with the Read tool:",
    "  • /home/vlad/javva/content/_meta.json — find the entry with \"id\":" + id + ". It defines this level's module, moduleTitle, title{tr,en}, summary{tr,en}, difficulty, estMinutes, and ejItems (Effective Java item numbers to weave in).",
    "  • /home/vlad/javva/content/level1.json — the GOLD-STANDARD example. Match this structure, depth, and quality EXACTLY.",
    "  • /home/vlad/javva/src/lib/schemas.ts — the authoritative LevelContentSchema and challenge shapes you MUST conform to.",
    "",
    "STEP 2 — Author the level as a single JSON object conforming to LevelContentSchema:",
    "  { \"id\": " + id + ', "xpReward": <int 40-80>, "objectives": [3 bilingual objectives], "sections": [2-4 sections], "challenges": [4-6 challenges] }',
    "",
    "RULES (follow ALL):",
    "  • BILINGUAL: every {tr,en} pair must be a real, natural translation — fluent Turkish AND fluent English. Java code, keywords, and identifiers stay in English in BOTH languages.",
    "  • Teach the exact topic from the meta `title`/`summary`, pitched at `difficulty`. Cover it thoroughly and correctly for Java 21.",
    "  • SECTIONS: markdown bodies. Use fenced ```java blocks for code, plus lists/tables where helpful. Use callouts where they add value: a line starting with `> [!tip]`, `> [!warn]`, or `> [!note]`. For each Effective Java item in meta.ejItems, include a `> [!ej N] ...` callout that states the item's advice in context.",
    "  • CHALLENGES: 4-6 per level, with VARIETY across types: mcq, predictOutput, fixBug, fillBlank, orderLines, code.",
    "      - Include at least ONE `code` challenge and at least one NON-code challenge.",
    "      - Each challenge: unique \"id\" like \"l" + id + "-mcq-1\"; \"prompt\" {tr,en}; \"xp\" int 15-40; \"explanation\" {tr,en} (shown after solving). Add \"hint\" {tr,en} where useful.",
    "      - mcq: optional \"code\" string shown above options; \"options\" [{id:\"a\",text:{tr,en}}, ...] (3-4); \"correctOptionId\". Set \"optionsMono\": true if options are code.",
    "      - predictOutput: \"code\" MUST be a COMPLETE runnable program declaring `public class Main { public static void main(String[] args) { ... } }`. \"expected\" = the EXACT stdout it prints. Keep output fully deterministic (NO randomness, hashing, dates, times, or HashMap/HashSet iteration order).",
    "      - fixBug: \"code\" is the buggy snippet; \"options\" are candidate fixes (usually code, set them as the text); \"correctOptionId\".",
    "      - fillBlank: \"code\" contains numbered blank tokens {{0}}, {{1}}, ... ; \"blanks\": [{accepted:[\"...\"], width?:n}, ...]. The number of {{n}} tokens MUST equal blanks.length. Accepted answers compared trimmed & exact.",
    "      - orderLines: \"lines\":[{id,text}], \"correctOrder\":[ids in correct order] (must list every line id once).",
    "      - code: \"entryClass\" (e.g. \"Solution\"), \"starter\" (skeleton with a TODO), \"solution\" (CORRECT reference that compiles and passes the test), \"testClass\" (e.g. \"SolutionTest\"), \"testSource\" (a JUnit 5 test class importing org.junit.jupiter.api.*). Keep tests deterministic. The starter's class/method signatures must match what the test calls.",
    "  • All Java must compile under Java 21. predictOutput `expected` and code `solution` will be EXECUTED and checked — they must be exactly right.",
    "",
    "STEP 3 — Write the JSON to /home/vlad/javva/content/level" + id + ".json with the Write tool. Output VALID JSON only (no comments, no trailing commas).",
    "",
    "STEP 4 — Verify with the Bash tool:",
    '    cd /home/vlad/javva && DATABASE_URL="file:./dev.db" pnpm verify:content ' + id,
    "  It must print \"1/1 levels OK\". If it reports ANY issue, FIX your JSON (re-Write the file) and re-run until it passes. Iterate up to 4 times. Typical fixes: make predictOutput `expected` match the real stdout exactly; ensure the code `solution` passes `testSource`; make fillBlank token count equal blanks length; ensure correctOptionId is among options.",
    "",
    "Return ONLY: the level id, whether verification passed (verified=true only if you saw \"1/1 levels OK\"), the list of challenge types you used, and a one-line note if anything is unresolved.",
  ].join("\n");
}

const SCHEMA = {
  type: "object",
  properties: {
    id: { type: "number" },
    verified: { type: "boolean" },
    types: { type: "array", items: { type: "string" } },
    note: { type: "string" },
  },
  required: ["id", "verified"],
  additionalProperties: true,
};

phase("Author");
log(`Authoring ${ids.length} level(s): ${ids[0]}..${ids[ids.length - 1]}`);

const results = await parallel(
  ids.map((id) => () =>
    agent(prompt(id), { label: `level-${id}`, phase: "Author", schema: SCHEMA }),
  ),
);

const verified = results.filter((r) => r && r.verified).map((r) => r.id);
const unverified = results
  .map((r, i) => (r && r.verified ? null : (r?.id ?? ids[i])))
  .filter((x) => x != null);

log(
  `verified ${verified.length}/${ids.length}` +
    (unverified.length ? ` — needs attention: ${unverified.join(", ")}` : " ✅"),
);

return { authored: ids.length, verified: verified.length, unverified };
