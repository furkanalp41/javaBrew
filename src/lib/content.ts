import { promises as fs } from "fs";
import path from "path";
import {
  LevelContentSchema,
  type Challenge,
  type FullLevel,
  type LevelContent,
} from "@/lib/schemas";
import { getLevelMeta } from "@/lib/curriculum";

// Authored content lives as JSON data files at the repo root /content directory,
// kept out of the bundle so the 300 files load on demand (server-side).
const CONTENT_DIR = path.join(process.cwd(), "content");

const cache = new Map<number, LevelContent | null>();
const useCache = process.env.NODE_ENV === "production";

export async function loadLevelContent(
  id: number,
): Promise<LevelContent | null> {
  if (useCache && cache.has(id)) return cache.get(id) ?? null;
  let result: LevelContent | null = null;
  try {
    const raw = await fs.readFile(
      path.join(CONTENT_DIR, `level${id}.json`),
      "utf8",
    );
    result = LevelContentSchema.parse(JSON.parse(raw));
  } catch {
    result = null;
  }
  if (useCache) cache.set(id, result);
  return result;
}

export async function getFullLevel(id: number): Promise<FullLevel | null> {
  const meta = getLevelMeta(id);
  if (!meta) return null;
  const content = await loadLevelContent(id);
  return { ...meta, content };
}

export async function getChallenge(
  levelId: number,
  challengeId: string,
): Promise<Challenge | null> {
  const content = await loadLevelContent(levelId);
  return content?.challenges.find((c) => c.id === challengeId) ?? null;
}

/** Does a content file exist for this level? (for roadmap "coming soon" state) */
export async function hasContent(id: number): Promise<boolean> {
  return (await loadLevelContent(id)) !== null;
}
