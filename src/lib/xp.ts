import type { Bilingual } from "@/lib/schemas";

export type Rank = {
  code: string;
  name: Bilingual;
  minBeans: number;
  icon: string; // emoji
};

// Roast tiers — the coffee-themed rank ladder.
export const RANKS: Rank[] = [
  { code: "green-bean", name: { tr: "Yeşil Çekirdek", en: "Green Bean" }, minBeans: 0, icon: "🌱" },
  { code: "light-roast", name: { tr: "Açık Kavrum", en: "Light Roast" }, minBeans: 250, icon: "☕" },
  { code: "medium-roast", name: { tr: "Orta Kavrum", en: "Medium Roast" }, minBeans: 750, icon: "☕" },
  { code: "dark-roast", name: { tr: "Koyu Kavrum", en: "Dark Roast" }, minBeans: 1600, icon: "🔥" },
  { code: "french-roast", name: { tr: "Fransız Kavrumu", en: "French Roast" }, minBeans: 3000, icon: "🔥" },
  { code: "espresso", name: { tr: "Espresso", en: "Espresso" }, minBeans: 5000, icon: "⚡" },
  { code: "barista", name: { tr: "Barista", en: "Barista" }, minBeans: 8000, icon: "🏆" },
  { code: "master-barista", name: { tr: "Usta Barista", en: "Master Barista" }, minBeans: 12000, icon: "👑" },
];

export function rankForBeans(beans: number): Rank {
  let current = RANKS[0];
  for (const r of RANKS) if (beans >= r.minBeans) current = r;
  return current;
}

export function nextRank(beans: number): Rank | null {
  return RANKS.find((r) => r.minBeans > beans) ?? null;
}

/** Progress (0..100) from the current rank toward the next. */
export function rankProgress(beans: number): number {
  const cur = rankForBeans(beans);
  const nxt = nextRank(beans);
  if (!nxt) return 100;
  const span = nxt.minBeans - cur.minBeans;
  return Math.round(((beans - cur.minBeans) / span) * 100);
}

export function rankByCode(code: string): Rank {
  return RANKS.find((r) => r.code === code) ?? RANKS[0];
}
