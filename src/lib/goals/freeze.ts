import { addDays, type DayKey } from "@/lib/data/stats";

import { createLocalStore } from "./store";

/** Streak freezes: skipped days that still keep the streak alive. */
export const FREEZES_PER_MONTH = 2;

export const parseFrozen = (raw: unknown): DayKey[] =>
  Array.isArray(raw)
    ? raw.filter((x): x is string => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x))
    : [];

export const freezeStore = createLocalStore<DayKey[]>("mentalist-freezes", [], parseFrozen);

export function freezesLeft(frozen: readonly DayKey[], today: DayKey): number {
  const month = today.slice(0, 7);
  return Math.max(0, FREEZES_PER_MONTH - frozen.filter((d) => d.startsWith(month)).length);
}

/**
 * Yesterday can be frozen only if it was missed, the streak was alive the day before,
 * and a freeze is still left this month.
 */
export function freezableDay(
  practiced: ReadonlySet<DayKey>,
  frozen: readonly DayKey[],
  today: DayKey,
  extra = 0,
): DayKey | null {
  const yesterday = addDays(today, -1);
  const covered = (d: DayKey) => practiced.has(d) || frozen.includes(d);
  if (covered(yesterday) || practiced.has(today)) return null;
  if (!covered(addDays(today, -2))) return null;
  return freezesLeft(frozen, today) + extra > 0 ? yesterday : null;
}
