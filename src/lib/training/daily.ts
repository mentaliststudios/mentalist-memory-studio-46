import type { CompletedSession } from "@/lib/data/activity";
import { addDays, dayKey, type DayKey } from "@/lib/data/stats";

/** The Daily workout: a few short games picked by date, the same for everyone. */
export const DAILY_COUNT = 3;
export const DAILY_PREFIX = "Daily ";

/** What is stored as the session's difficulty, e.g. "Daily 4" (the tier that was played). */
export const dailyLabel = (tier: number) => `${DAILY_PREFIX}${tier}`;

export const isDailyDifficulty = (difficulty: string | null | undefined) =>
  /^Daily \d{1,3}$/.test(difficulty ?? "");

/** Small seeded generator so a given date always gives the same plan. */
export function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Which games are in the workout on a given day (Fisher-Yates driven by the date). */
export function dailyCategories(day: DayKey, ids: readonly string[]): string[] {
  const random = seeded(`mentalist-daily-${day}`);
  const pool = [...ids];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(DAILY_COUNT, pool.length));
}

export interface DailyItem {
  categoryId: string;
  tier: number;
  done: boolean;
}

/** Games already finished as Daily on this day. */
export function dailyDoneOn(
  sessions: readonly CompletedSession[],
  day: DayKey,
  timeZone: string,
): Set<string> {
  const done = new Set<string>();
  for (const s of sessions) {
    if (s.session_type === "training" && isDailyDifficulty(s.difficulty)) {
      if (dayKey(s.completed_at, timeZone) === day) done.add(s.activity_key);
    }
  }
  return done;
}

/** Today's plan. The tier is the player's highest cleared tier in that game (at least 1). */
export function dailyPlan(
  day: DayKey,
  ids: readonly string[],
  clearedTier: (categoryId: string) => number,
  done: ReadonlySet<string>,
): DailyItem[] {
  return dailyCategories(day, ids).map((categoryId) => ({
    categoryId,
    tier: Math.max(1, clearedTier(categoryId)),
    done: done.has(categoryId),
  }));
}

/** Days on which every game of that day's workout was finished, newest first not guaranteed. */
export function completedDailyDays(
  sessions: readonly CompletedSession[],
  ids: readonly string[],
  timeZone: string,
): Set<DayKey> {
  const byDay = new Map<DayKey, Set<string>>();
  for (const s of sessions) {
    if (s.session_type !== "training" || !isDailyDifficulty(s.difficulty)) continue;
    const day = dayKey(s.completed_at, timeZone);
    const set = byDay.get(day) ?? new Set<string>();
    set.add(s.activity_key);
    byDay.set(day, set);
  }
  const complete = new Set<DayKey>();
  for (const [day, done] of byDay) {
    if (dailyCategories(day, ids).every((id) => done.has(id))) complete.add(day);
  }
  return complete;
}

/** Consecutive complete days ending today (or yesterday while today is still open). */
export function dailyStreak(complete: ReadonlySet<DayKey>, today: DayKey): number {
  let cursor = complete.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (complete.has(cursor)) {
    n += 1;
    cursor = addDays(cursor, -1);
  }
  return n;
}

/** Points for a day: the best score (0-100) in each Daily game finished that day, added up (max 300). */
export function dailyPoints(
  sessions: readonly CompletedSession[],
  day: DayKey,
  timeZone: string,
): number {
  const best = new Map<string, number>();
  for (const s of sessions) {
    if (s.session_type !== "training" || !isDailyDifficulty(s.difficulty)) continue;
    if (dayKey(s.completed_at, timeZone) !== day || !s.total_items) continue;
    const pct = Math.round(((s.correct_items ?? 0) / s.total_items) * 100);
    best.set(s.activity_key, Math.max(best.get(s.activity_key) ?? 0, pct));
  }
  return Math.min(
    300,
    [...best.values()].reduce((a, b) => a + b, 0),
  );
}
