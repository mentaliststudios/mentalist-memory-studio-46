import { addDays, type DayKey } from "@/lib/data/stats";
import { seeded } from "@/lib/training/daily";
import type { RankRange, RankRow } from "./leaderboard";

/**
 * Rivals are characters of the app, not people: they have fixed names, are marked as rivals on the
 * board, and their points are computed from the date (never stored, never sent anywhere).
 */
export const RIVAL_PREFIX = "rival:";
export const isRival = (userId: string) => userId.startsWith(RIVAL_PREFIX);

const RIVALS = [
  { name: "Cipher", base: 190 },
  { name: "Atlas", base: 165 },
  { name: "Vega", base: 140 },
  { name: "Echo", base: 120 },
  { name: "Mnemo", base: 105 },
  { name: "Orion", base: 90 },
  { name: "Lumen", base: 75 },
  { name: "Sage", base: 60 },
] as const;

const DAYS: Record<RankRange, number> = { today: 1, week: 7, month: 30, all: 60 };

/** Points one rival earns on one day: a steady habit, with an occasional day off. Max 300. */
export function rivalDayPoints(name: string, base: number, day: DayKey): number {
  const rng = seeded(`rival:${name}:${day}`);
  if (rng() < 0.12) return 0;
  return Math.min(300, Math.round(base * (0.55 + 0.45 * rng())));
}

/** The rivals' totals for a range ending today. */
export function rivalRows(range: RankRange, today: DayKey): RankRow[] {
  return RIVALS.map(({ name, base }) => {
    let score = 0;
    for (let i = 0; i < DAYS[range]; i++) score += rivalDayPoints(name, base, addDays(today, -i));
    return { userId: `${RIVAL_PREFIX}${name}`, nickname: name, score };
  });
}

/** Real rows plus the rivals, highest first (ties keep real people ahead). */
export function withRivals(rows: readonly RankRow[], range: RankRange, today: DayKey): RankRow[] {
  const real = rows.map((r, i) => ({ r, i }));
  const rivals = rivalRows(range, today).map((r, i) => ({ r, i: rows.length + i }));
  return [...real, ...rivals].sort((a, b) => b.r.score - a.r.score || a.i - b.i).map((x) => x.r);
}

/** Coins for finishing the week among the best: 1st 60, top 3 40, top 10 20. */
export function weeklyPlacementReward(position: number | null): number {
  if (position === null) return 0;
  if (position === 1) return 60;
  if (position <= 3) return 40;
  if (position <= 10) return 20;
  return 0;
}

/** A key that changes every 7 days, for claiming once per week. */
export function weekKey(day: DayKey): string {
  const [y, m, d] = day.split("-").map(Number);
  return `week:${Math.floor(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1) / 86_400_000 / 7)}`;
}
