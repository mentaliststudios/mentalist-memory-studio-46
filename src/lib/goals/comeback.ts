import { addDays, type DayKey } from "@/lib/data/stats";

/** Days away that count as a break worth a welcome back. */
export const COMEBACK_MIN_GAP = 3;
/** A return is rewarded for this many days after it happens. */
const CLAIM_WINDOW_DAYS = 7;

const dayNumber = (key: DayKey) => Math.round(Date.parse(`${key}T00:00:00Z`) / 86_400_000);

export interface Return {
  /** First practice day after the break. */
  day: DayKey;
  /** Days without practice before it, counting the day of the return itself as 0. */
  gap: number;
}

export interface ComebackState {
  /** Days since the last practice while no practice has happened today; null when none applies. */
  waiting: number | null;
  /** Recent returns after a break, which each earn one chest. */
  returns: Return[];
}

/** A gentle comeback: no punishment for the break, only a reward for coming back. */
export function comebackState(
  practiceDays: { keys(): Iterable<DayKey> },
  today: DayKey,
): ComebackState {
  const days = [...practiceDays.keys()].filter((d) => d <= today).sort();
  const returns: Return[] = [];
  const oldest = addDays(today, -CLAIM_WINDOW_DAYS);
  for (let i = 1; i < days.length; i++) {
    const gap = dayNumber(days[i]!) - dayNumber(days[i - 1]!) - 1;
    if (gap + 1 >= COMEBACK_MIN_GAP && days[i]! >= oldest)
      returns.push({ day: days[i]!, gap: gap + 1 });
  }
  const last = days[days.length - 1];
  const away = last !== undefined && last < today ? dayNumber(today) - dayNumber(last) : 0;
  return { waiting: away >= COMEBACK_MIN_GAP ? away : null, returns };
}

/** Chest for a return: bigger the longer the break (a long break earns a bigger welcome). */
export function comebackRarity(gap: number): "common" | "rare" | "epic" {
  if (gap >= 30) return "epic";
  return gap >= 7 ? "rare" : "common";
}
