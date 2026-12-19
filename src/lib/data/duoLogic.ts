import { addDays, type DayKey } from "@/lib/data/stats";

/** Duo missions between two friends use the public daily points (a day counts when points > 0). */
export const DUO_WEEK_TARGET = 600;
export const DUO_MIN_EACH = 100;
export const DUO_REWARD = 30;

export interface DayScore {
  day: DayKey;
  score: number;
}

/** Days with points, as a set. */
export const activeDays = (rows: readonly DayScore[]): Set<DayKey> =>
  new Set(rows.filter((r) => r.score > 0).map((r) => r.day));

/**
 * Days in a row, ending today or yesterday, on which BOTH friends scored.
 * Today not being done yet does not break the run.
 */
export function duoStreak(mine: ReadonlySet<DayKey>, theirs: ReadonlySet<DayKey>, today: DayKey) {
  const both = (d: DayKey) => mine.has(d) && theirs.has(d);
  let cursor = both(today) ? today : addDays(today, -1);
  let n = 0;
  while (both(cursor)) {
    n++;
    cursor = addDays(cursor, -1);
  }
  return n;
}

export interface DuoWeek {
  mine: number;
  theirs: number;
  total: number;
  done: boolean;
}

const sumDays = (rows: readonly DayScore[], from: DayKey, to: DayKey) =>
  rows.filter((r) => r.day >= from && r.day <= to).reduce((a, r) => a + r.score, 0);

/** Last 7 days together: reach the target as a pair, each putting in at least a share. */
export function duoWeek(
  mine: readonly DayScore[],
  theirs: readonly DayScore[],
  today: DayKey,
): DuoWeek {
  const from = addDays(today, -6);
  const a = sumDays(mine, from, today);
  const b = sumDays(theirs, from, today);
  return {
    mine: a,
    theirs: b,
    total: a + b,
    done: a + b >= DUO_WEEK_TARGET && a >= DUO_MIN_EACH && b >= DUO_MIN_EACH,
  };
}
