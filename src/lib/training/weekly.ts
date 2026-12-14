import type { CompletedSession } from "@/lib/data/activity";
import { addDays, dayKey, weekdayIndex, type DayKey } from "@/lib/data/stats";
import { completedDailyDays, seeded } from "./daily";

/** Weekly challenges: three goals per week (Monday to Sunday), the same for everyone. */
export const WEEKLY_COUNT = 3;

export type ChallengeKind = "sessions" | "days" | "games" | "minutes" | "perfect" | "daily";

/** Easy, medium and hard target for each kind. */
const TARGETS: Record<ChallengeKind, readonly [number, number, number]> = {
  sessions: [5, 8, 12],
  days: [3, 4, 5],
  games: [3, 4, 5],
  minutes: [20, 40, 60],
  perfect: [1, 2, 3],
  daily: [2, 3, 4],
};
const KINDS = Object.keys(TARGETS) as ChallengeKind[];

export interface Challenge {
  kind: ChallengeKind;
  target: number;
}

export interface ChallengeProgress extends Challenge {
  value: number;
  done: boolean;
}

/** The Monday of the week that contains `day`. */
export const weekStart = (day: DayKey): DayKey => addDays(day, -weekdayIndex(day));

/** Days left in the week, counting today (7 on Monday, 1 on Sunday). */
export const daysLeftInWeek = (day: DayKey): number => 7 - weekdayIndex(day);

/** The week's three challenges: different kinds, each with a target level picked by the week. */
export function weeklyChallenges(start: DayKey): Challenge[] {
  const random = seeded(`mentalist-weekly-${start}`);
  const pool = [...KINDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, WEEKLY_COUNT).map((kind) => ({
    kind,
    target: TARGETS[kind][Math.floor(random() * 3)],
  }));
}

/** Raw figures for one week's sessions, one per kind of challenge. */
export function weekValues(
  weekSessions: readonly CompletedSession[],
  timeZone: string,
  dailyDaysInWeek: number,
): Record<ChallengeKind, number> {
  const days = new Set(weekSessions.map((s) => dayKey(s.completed_at, timeZone)));
  const games = new Set(
    weekSessions.filter((s) => s.session_type === "training").map((s) => s.activity_key),
  );
  const seconds = weekSessions.reduce((sum, s) => sum + s.duration_seconds, 0);
  return {
    sessions: weekSessions.length,
    days: days.size,
    games: games.size,
    minutes: Math.floor(seconds / 60),
    perfect: weekSessions.filter(
      (s) => (s.total_items ?? 0) > 0 && s.correct_items === s.total_items,
    ).length,
    daily: dailyDaysInWeek,
  };
}

/** How far the week's sessions get toward each challenge. */
function progressFor(
  challenges: readonly Challenge[],
  weekSessions: readonly CompletedSession[],
  timeZone: string,
  dailyDaysInWeek: number,
): ChallengeProgress[] {
  const values = weekValues(weekSessions, timeZone, dailyDaysInWeek);
  return challenges.map((c) => ({
    ...c,
    value: Math.min(values[c.kind], c.target),
    done: values[c.kind] >= c.target,
  }));
}

/** This week's figures for the given sessions (used by the person's own goals). */
export function currentWeekValues(
  sessions: readonly CompletedSession[],
  categoryIds: readonly string[],
  timeZone: string,
  today: DayKey,
): Record<ChallengeKind, number> {
  const start = weekStart(today);
  const inWeek = groupByWeek(sessions, timeZone).get(start) ?? [];
  return weekValues(inWeek, timeZone, completedDailyDays(inWeek, categoryIds, timeZone).size);
}

function groupByWeek(sessions: readonly CompletedSession[], timeZone: string) {
  const byWeek = new Map<DayKey, CompletedSession[]>();
  for (const s of sessions) {
    const start = weekStart(dayKey(s.completed_at, timeZone));
    const list = byWeek.get(start) ?? [];
    list.push(s);
    byWeek.set(start, list);
  }
  return byWeek;
}

/** Progress for one week (given by its Monday). */
export function weekProgress(
  sessions: readonly CompletedSession[],
  start: DayKey,
  categoryIds: readonly string[],
  timeZone: string,
): ChallengeProgress[] {
  const inWeek = groupByWeek(sessions, timeZone).get(start) ?? [];
  const daily = [...completedDailyDays(inWeek, categoryIds, timeZone)].length;
  return progressFor(weeklyChallenges(start), inWeek, timeZone, daily);
}

export interface WeeklySummary {
  /** Weeks (with any practice) in which all three challenges were finished. */
  weeksCleared: number;
  /** Consecutive cleared weeks, ending this week or last week while this one is still open. */
  weekStreak: number;
  /** This week's challenges and progress. */
  current: ChallengeProgress[];
  currentCleared: boolean;
}

export function summarizeWeekly(
  sessions: readonly CompletedSession[],
  categoryIds: readonly string[],
  timeZone: string,
  today: DayKey,
): WeeklySummary {
  const byWeek = groupByWeek(sessions, timeZone);
  const cleared = new Set<DayKey>();
  for (const [start, inWeek] of byWeek) {
    const daily = completedDailyDays(inWeek, categoryIds, timeZone).size;
    const progress = progressFor(weeklyChallenges(start), inWeek, timeZone, daily);
    if (progress.every((p) => p.done)) cleared.add(start);
  }
  const thisWeek = weekStart(today);
  const current = weekProgress(sessions, thisWeek, categoryIds, timeZone);
  let cursor = cleared.has(thisWeek) ? thisWeek : addDays(thisWeek, -7);
  let weekStreak = 0;
  while (cleared.has(cursor)) {
    weekStreak += 1;
    cursor = addDays(cursor, -7);
  }
  return {
    weeksCleared: cleared.size,
    weekStreak,
    current,
    currentCleared: cleared.has(thisWeek),
  };
}
