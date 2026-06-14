import { prisma } from "@/lib/db";
import { loadLevelContent } from "@/lib/content";
import { TOTAL_LEVELS, MODULES } from "@/lib/curriculum";
import { rankForBeans, nextRank, rankProgress, type Rank } from "@/lib/xp";
import type { Challenge } from "@/lib/schemas";

/* ───────────────────────── stats helpers ───────────────────────── */

async function ensureStats(userId: string) {
  const existing = await prisma.userStats.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.userStats.create({ data: { userId } });
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function computeStreak(
  prevDate: Date | null,
  prevStreak: number,
  now: Date,
): number {
  if (!prevDate) return 1;
  const prev = dayKey(prevDate);
  const today = dayKey(now);
  if (prev === today) return Math.max(prevStreak, 1);
  const yesterday = dayKey(new Date(now.getTime() - 86_400_000));
  if (prev === yesterday) return prevStreak + 1;
  return 1;
}

async function applyActivity(userId: string, beans: number) {
  const stats = await ensureStats(userId);
  const now = new Date();
  const newBeans = stats.xpBeans + beans;
  const newStreak = computeStreak(stats.lastActiveDate, stats.streakDays, now);
  const oldRank = rankForBeans(stats.xpBeans).code;
  const newRank = rankForBeans(newBeans);
  await prisma.userStats.update({
    where: { userId },
    data: {
      xpBeans: newBeans,
      streakDays: newStreak,
      lastActiveDate: now,
      rank: newRank.code,
    },
  });
  return { beans: newBeans, rank: newRank, rankUp: newRank.code !== oldRank };
}

async function bumpReached(userId: string, levelId: number) {
  const stats = await ensureStats(userId);
  const reached = Math.min(levelId + 1, TOTAL_LEVELS);
  if (reached > stats.highestLevelReached) {
    await prisma.userStats.update({
      where: { userId },
      data: { highestLevelReached: reached },
    });
  }
}

/* ───────────────────────── reads ───────────────────────── */

export async function getCompletedLevelIds(
  userId: string,
): Promise<Set<number>> {
  const rows = await prisma.levelProgress.findMany({
    where: { userId, status: "completed" },
    select: { levelId: true },
  });
  return new Set(rows.map((r) => r.levelId));
}

export type ProgressEntry = { status: string; stars: number };

export async function getProgressMap(
  userId: string,
): Promise<Map<number, ProgressEntry>> {
  const rows = await prisma.levelProgress.findMany({
    where: { userId },
    select: { levelId: true, status: true, stars: true },
  });
  return new Map(rows.map((r) => [r.levelId, { status: r.status, stars: r.stars }]));
}

export function isUnlocked(levelId: number, completed: Set<number>): boolean {
  return levelId === 1 || completed.has(levelId - 1);
}

export async function getSolvedChallengeIds(
  userId: string,
  levelId: number,
): Promise<Set<string>> {
  const rows = await prisma.challengeAttempt.findMany({
    where: { userId, levelId, success: true },
    select: { challengeId: true },
  });
  return new Set(rows.map((r) => r.challengeId));
}

export type Overview = {
  beans: number;
  rank: Rank;
  next: Rank | null;
  rankProgress: number;
  streak: number;
  highestLevel: number;
  completed: number;
  total: number;
  percent: number;
};

export async function getOverview(userId: string): Promise<Overview> {
  const stats = await ensureStats(userId);
  const completed = await prisma.levelProgress.count({
    where: { userId, status: "completed" },
  });
  return {
    beans: stats.xpBeans,
    rank: rankForBeans(stats.xpBeans),
    next: nextRank(stats.xpBeans),
    rankProgress: rankProgress(stats.xpBeans),
    streak: stats.streakDays,
    highestLevel: stats.highestLevelReached,
    completed,
    total: TOTAL_LEVELS,
    percent: Math.round((completed / TOTAL_LEVELS) * 100),
  };
}

export async function getModuleProgress(
  userId: string,
): Promise<Record<string, { completed: number; total: number }>> {
  const completed = await getCompletedLevelIds(userId);
  const out: Record<string, { completed: number; total: number }> = {};
  for (const m of MODULES) {
    const [a, b] = m.range;
    let done = 0;
    for (let id = a; id <= b; id++) if (completed.has(id)) done++;
    out[m.id] = { completed: done, total: b - a + 1 };
  }
  return out;
}

/* ───────────────────────── writes ───────────────────────── */

async function ensureLevelInProgress(userId: string, levelId: number) {
  await prisma.levelProgress.upsert({
    where: { userId_levelId: { userId, levelId } },
    update: {},
    create: { userId, levelId, status: "in_progress" },
  });
}

async function maybeCompleteLevel(
  userId: string,
  levelId: number,
): Promise<{ justCompleted: boolean; bonus: number }> {
  const content = await loadLevelContent(levelId);
  if (!content || content.challenges.length === 0)
    return { justCompleted: false, bonus: 0 };

  const lp = await prisma.levelProgress.findUnique({
    where: { userId_levelId: { userId, levelId } },
  });
  if (lp?.status === "completed") return { justCompleted: false, bonus: 0 };

  const solved = await getSolvedChallengeIds(userId, levelId);
  const allSolved = content.challenges.every((c) => solved.has(c.id));
  if (!allSolved) return { justCompleted: false, bonus: 0 };

  const failed = await prisma.challengeAttempt.count({
    where: { userId, levelId, success: false },
  });
  const stars = failed === 0 ? 3 : failed <= 2 ? 2 : 1;

  await prisma.levelProgress.update({
    where: { userId_levelId: { userId, levelId } },
    data: { status: "completed", completedAt: new Date(), stars },
  });
  return { justCompleted: true, bonus: content.xpReward };
}

export type SuccessSummary = {
  firstTime: boolean;
  beansAwarded: number;
  levelCompleted: boolean;
  rankUp: boolean;
  newRank: Rank;
  nextLevelId: number | null;
};

/** Record a successful challenge solve and roll up XP / completion / rank. */
export async function recordSuccessfulChallenge(
  userId: string,
  levelId: number,
  challenge: Challenge,
  opts?: { code?: string; durationMs?: number },
): Promise<SuccessSummary> {
  const prior = await prisma.challengeAttempt.findFirst({
    where: { userId, levelId, challengeId: challenge.id, success: true },
    select: { id: true },
  });
  const firstTime = !prior;

  await prisma.challengeAttempt.create({
    data: {
      userId,
      levelId,
      challengeId: challenge.id,
      success: true,
      submittedCode: opts?.code,
      durationMs: opts?.durationMs ?? 0,
    },
  });

  await ensureLevelInProgress(userId, levelId);

  let beans = firstTime ? challenge.xp : 0;
  const completion = await maybeCompleteLevel(userId, levelId);
  if (completion.justCompleted) {
    beans += completion.bonus;
    await bumpReached(userId, levelId);
  }

  const activity = await applyActivity(userId, beans);

  return {
    firstTime,
    beansAwarded: beans,
    levelCompleted: completion.justCompleted,
    rankUp: activity.rankUp,
    newRank: activity.rank,
    nextLevelId:
      completion.justCompleted && levelId < TOTAL_LEVELS ? levelId + 1 : null,
  };
}

/** Record a failed attempt (for stars / analytics). */
export async function recordFailedChallenge(
  userId: string,
  levelId: number,
  challengeId: string,
  opts?: { code?: string },
) {
  await ensureLevelInProgress(userId, levelId);
  await prisma.challengeAttempt.create({
    data: {
      userId,
      levelId,
      challengeId,
      success: false,
      submittedCode: opts?.code,
    },
  });
}
