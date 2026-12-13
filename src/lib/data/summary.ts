import { techniques } from "@/config/techniques";
import { trainingCategories } from "@/config/training";
import { completedDailyDays, dailyStreak } from "@/lib/training/daily";
import { trails } from "@/config/trails";
import { completedTrails } from "@/lib/training/trails";
import { summarizeWeekly } from "@/lib/training/weekly";
import { highestTierCleared } from "@/lib/training/tiers";
import type { ActivitySnapshot } from "./activity";
import { accuracyByActivity, currentStreak, dayKey, longestStreak, type DayKey } from "./stats";

export interface PracticeSummary {
  today: DayKey;
  /** Completed sessions per calendar day (user's time zone). */
  practiceDays: Map<DayKey, number>;
  currentStreak: number;
  longestStreak: number;
  totalSeconds: number;
  sessionCount: number;
  accuracy: Map<string, number>;
  /** How many different memory techniques were practiced or reviewed at least once. */
  techniquesPracticed: number;
  /** Days on which the whole Daily workout was finished. */
  dailyDays: number;
  dailyStreak: number;
  /** Highest Climb tier cleared in any game. */
  bestTier: number;
  /** Guided trails finished. */
  trailsDone: number;
  /** Weeks in which all three weekly challenges were finished, and the run of them in a row. */
  weeksCleared: number;
  weekStreak: number;
}

const techniqueIds = new Set(techniques.map((x) => x.id));

/** Derives every practice figure from saved sessions. Nothing here is estimated or invented. */
export function summarizePractice(
  snapshot: Pick<ActivitySnapshot, "sessions" | "sessionCount">,
  timeZone: string,
  now: Date = new Date(),
): PracticeSummary {
  const practiceDays = new Map<DayKey, number>();
  let totalSeconds = 0;
  for (const s of snapshot.sessions) {
    const key = dayKey(s.completed_at, timeZone);
    practiceDays.set(key, (practiceDays.get(key) ?? 0) + 1);
    totalSeconds += s.duration_seconds;
  }
  const days = new Set(practiceDays.keys());
  const today = dayKey(now, timeZone);
  const categoryIds = trainingCategories.map((c) => c.id);
  const dailyComplete = completedDailyDays(snapshot.sessions, categoryIds, timeZone);
  const weekly = summarizeWeekly(snapshot.sessions, categoryIds, timeZone, today);
  return {
    today,
    practiceDays,
    currentStreak: currentStreak(days, today),
    longestStreak: longestStreak(days),
    totalSeconds,
    sessionCount: snapshot.sessionCount,
    accuracy: accuracyByActivity(snapshot.sessions),
    techniquesPracticed: new Set(
      snapshot.sessions.map((s) => s.activity_key).filter((k) => techniqueIds.has(k)),
    ).size,
    dailyDays: dailyComplete.size,
    dailyStreak: dailyStreak(dailyComplete, today),
    trailsDone: completedTrails(trails, snapshot.sessions),
    weeksCleared: weekly.weeksCleared,
    weekStreak: weekly.weekStreak,
    bestTier: Math.max(0, ...categoryIds.map((id) => highestTierCleared(snapshot.sessions, id))),
  };
}
