import type { CompletedSession } from "@/lib/data/activity";
import { addDays, dayKey, weekKeys, type DayKey } from "@/lib/data/stats";

export interface WeekStats {
  sessions: number;
  minutes: number;
  days: number;
  /** 0-100, or null when no scored answers that week. */
  accuracy: number | null;
}

function statsFor(
  sessions: readonly CompletedSession[],
  keys: ReadonlySet<DayKey>,
  timeZone: string,
): WeekStats {
  let count = 0;
  let seconds = 0;
  let correct = 0;
  let total = 0;
  const days = new Set<DayKey>();
  for (const s of sessions) {
    const key = dayKey(s.completed_at, timeZone);
    if (!keys.has(key)) continue;
    count += 1;
    seconds += s.duration_seconds;
    days.add(key);
    if ((s.total_items ?? 0) > 0) {
      correct += s.correct_items ?? 0;
      total += s.total_items ?? 0;
    }
  }
  return {
    sessions: count,
    minutes: Math.floor(seconds / 60),
    days: days.size,
    accuracy: total > 0 ? Math.round((correct / total) * 100) : null,
  };
}

/** This week (Monday to today) next to the previous full week. */
export function weeklySummary(
  sessions: readonly CompletedSession[],
  timeZone: string,
  today: DayKey,
) {
  return {
    thisWeek: statsFor(sessions, new Set(weekKeys(today)), timeZone),
    lastWeek: statsFor(sessions, new Set(weekKeys(addDays(today, -7))), timeZone),
  };
}
