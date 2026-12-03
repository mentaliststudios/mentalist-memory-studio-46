/** Spaced-repetition scheduling (a simplified SM-2). Pure functions: no database, no clock. */

export type ReviewRating = "again" | "hard" | "good" | "easy";

export interface ScheduleState {
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
}

export interface NextSchedule extends ScheduleState {
  dueAt: Date;
}

export const INITIAL_SCHEDULE: ScheduleState = {
  intervalDays: 0,
  easeFactor: 2.5,
  repetitions: 0,
  lapses: 0,
};

const MIN_EASE = 1.3;
const MAX_INTERVAL_DAYS = 365;
/** A forgotten memory comes back later in the same sitting. */
const RELEARN_MINUTES = 10;
const DAY_MS = 86_400_000;

const clampEase = (ease: number) => Math.max(MIN_EASE, Math.round(ease * 100) / 100);

/** How the next review is scheduled after rating a recall attempt. */
export function nextSchedule(
  previous: ScheduleState | null,
  rating: ReviewRating,
  now: Date,
): NextSchedule {
  const prev = previous ?? INITIAL_SCHEDULE;

  if (rating === "again") {
    return {
      intervalDays: 0,
      easeFactor: clampEase(prev.easeFactor - 0.2),
      repetitions: 0,
      lapses: prev.lapses + 1,
      dueAt: new Date(now.getTime() + RELEARN_MINUTES * 60_000),
    };
  }

  const repetitions = prev.repetitions + 1;
  let easeFactor = prev.easeFactor;
  let interval: number;

  if (rating === "hard") {
    easeFactor = clampEase(prev.easeFactor - 0.15);
    interval = repetitions === 1 ? 1 : Math.round(prev.intervalDays * 1.2);
  } else if (rating === "good") {
    interval = repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.round(prev.intervalDays * easeFactor);
  } else {
    easeFactor = clampEase(prev.easeFactor + 0.15);
    interval =
      repetitions === 1 ? 3 : repetitions === 2 ? 7 : Math.round(prev.intervalDays * easeFactor * 1.3);
  }

  // Never go backwards after a success, and never beyond a year.
  const floor = rating === "hard" ? 1 : Math.max(1, Math.floor(prev.intervalDays) + 1);
  const intervalDays = Math.min(MAX_INTERVAL_DAYS, Math.max(floor, interval));

  return {
    intervalDays,
    easeFactor,
    repetitions,
    lapses: prev.lapses,
    dueAt: new Date(now.getTime() + intervalDays * DAY_MS),
  };
}
