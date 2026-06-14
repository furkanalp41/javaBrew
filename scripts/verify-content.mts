/**
 * Content verifier — the adversarial correctness check for authored levels.
 *
 *   pnpm verify:content            # verify every content/level*.json
 *   pnpm verify:content 2 3 4      # verify only the given level ids
 *
 * For each level it:
 *   1. validates the JSON against LevelContentSchema (Zod),
 *   2. runs every `code` challenge's reference solution against its JUnit test
 *      (must pass) — via the sandboxed runner on JAVA_RUNNER_URL,
 *   3. runs every `predictOutput` snippet (a complete `public class Main`) and
 *      checks its stdout equals the stated `expected`,
 *   4. sanity-checks mcq/fixBug correctOptionId and fillBlank/orderLines shape.
 *
 * Requires the runner: `pnpm runner:build && pnpm runner:start`.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { LevelContentSchema, type LevelContent } from "../src/lib/schemas.ts";
import { normalizeOutput } from "../src/lib/grading.ts";

const RUNNER = process.env.JAVA_RUNNER_URL ?? "http://localhost:8080";
const CONTENT_DIR = path.join(process.cwd(), "content");

type RunResp = {
  ok: boolean;
  compileError?: string;
  stdout?: string;
  stderr?: string;
  timedOut?: boolean;
  tests?: { name: string; passed: boolean; message?: string }[];
  error?: string;
};

async function runJava(body: unknown): Promise<RunResp> {
  const res = await fetch(`${RUNNER}/run`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await res.json()) as RunResp;
}

type Issue = { level: number; where: string; detail: string };

async function verifyLevel(
  id: number,
  content: LevelContent,
  issues: Issue[],
) {
  for (const c of content.challenges) {
    if (c.type === "code") {
      const r = await runJava({
        mode: "junit",
        testClass: c.testClass,
        files: [
          { name: `${c.entryClass}.java`, content: c.solution },
          { name: `${c.testClass}.java`, content: c.testSource },
        ],
      });
      if (r.error)
        issues.push({ level: id, where: `code:${c.id}`, detail: `runner error: ${r.error}` });
      else if (r.compileError)
        issues.push({ level: id, where: `code:${c.id}`, detail: `solution compile error: ${r.compileError.split("\n")[0]}` });
      else if (r.timedOut)
        issues.push({ level: id, where: `code:${c.id}`, detail: "solution timed out" });
      else if (!r.tests?.length)
        issues.push({ level: id, where: `code:${c.id}`, detail: "no tests discovered" });
      else {
        const failed = r.tests.filter((t) => !t.passed);
        if (failed.length)
          issues.push({
            level: id,
            where: `code:${c.id}`,
            detail: `reference solution fails: ${failed.map((t) => `${t.name} (${t.message ?? ""})`).join("; ")}`,
          });
      }
    } else if (c.type === "predictOutput") {
      const r = await runJava({
        mode: "run",
        mainClass: "Main",
        files: [{ name: "Main.java", content: c.code }],
      });
      if (r.error)
        issues.push({ level: id, where: `predict:${c.id}`, detail: `runner error: ${r.error}` });
      else if (r.compileError)
        issues.push({ level: id, where: `predict:${c.id}`, detail: `compile error (must be 'public class Main'): ${r.compileError.split("\n")[0]}` });
      else if (r.timedOut)
        issues.push({ level: id, where: `predict:${c.id}`, detail: "timed out" });
      else if (normalizeOutput(r.stdout ?? "") !== normalizeOutput(c.expected))
        issues.push({
          level: id,
          where: `predict:${c.id}`,
          detail: `expected !== actual.\n  expected: ${JSON.stringify(c.expected)}\n  actual:   ${JSON.stringify(r.stdout ?? "")}`,
        });
    } else if (c.type === "mcq" || c.type === "fixBug") {
      if (!c.options.some((o) => o.id === c.correctOptionId))
        issues.push({ level: id, where: `${c.type}:${c.id}`, detail: "correctOptionId not among options" });
    } else if (c.type === "orderLines") {
      const ids = new Set(c.lines.map((l) => l.id));
      if (c.correctOrder.length !== c.lines.length || !c.correctOrder.every((x) => ids.has(x)))
        issues.push({ level: id, where: `order:${c.id}`, detail: "correctOrder doesn't match line ids" });
    } else if (c.type === "fillBlank") {
      const n = (c.code.match(/\{\{(\d+)\}\}/g) ?? []).length;
      if (n !== c.blanks.length)
        issues.push({ level: id, where: `fill:${c.id}`, detail: `code has ${n} blanks but ${c.blanks.length} answers` });
    }
  }
}

async function main() {
  const argIds = process.argv.slice(2).map(Number).filter(Boolean);
  let files: string[];
  try {
    files = (await fs.readdir(CONTENT_DIR)).filter((f) => /^level\d+\.json$/.test(f));
  } catch {
    console.error("No content directory.");
    process.exit(1);
  }

  // runner up?
  try {
    await fetch(`${RUNNER}/health`);
  } catch {
    console.error(`✗ Runner not reachable at ${RUNNER}. Start it: pnpm runner:start`);
    process.exit(2);
  }

  const ids = (argIds.length
    ? argIds
    : files.map((f) => Number(f.match(/\d+/)![0]))
  ).sort((a, b) => a - b);

  const issues: Issue[] = [];
  let okCount = 0;
  for (const id of ids) {
    const file = path.join(CONTENT_DIR, `level${id}.json`);
    let parsed: LevelContent;
    try {
      const raw = await fs.readFile(file, "utf8");
      const res = LevelContentSchema.safeParse(JSON.parse(raw));
      if (!res.success) {
        issues.push({ level: id, where: "schema", detail: res.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") });
        continue;
      }
      parsed = res.data;
      if (parsed.id !== id)
        issues.push({ level: id, where: "schema", detail: `id field is ${parsed.id}, expected ${id}` });
    } catch (e) {
      issues.push({ level: id, where: "read/json", detail: String((e as Error).message) });
      continue;
    }
    const before = issues.length;
    await verifyLevel(id, parsed, issues);
    if (issues.length === before) okCount++;
    process.stdout.write(issues.length === before ? "." : "x");
  }
  process.stdout.write("\n");

  console.log(`\n${okCount}/${ids.length} levels OK.`);
  if (issues.length) {
    console.log(`\n${issues.length} issue(s):`);
    for (const i of issues) console.log(`  • L${i.level} [${i.where}] ${i.detail}`);
    process.exit(1);
  }
  console.log("✅ All checked content is valid and executable challenges pass.");
}

main();
