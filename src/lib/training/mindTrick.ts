import type { DayKey } from "@/lib/data/stats";
import { seeded } from "./daily";

/** The Mentalist's trick of the day: a number the player picks is cancelled out, so the end is known. */
export const TRICK_ID = "trick";
export const TRICK_REWARD = 10;

export interface MindTrick {
  /** Multiplier. */
  k: number;
  /** Added after multiplying: k times the secret result. */
  add: number;
  /** The number everyone ends with. */
  result: number;
}

/** Same trick for everyone on a given day. Steps: pick n, multiply by k, add `add`, divide by k, subtract n. */
export function trickFor(day: DayKey): MindTrick {
  const rng = seeded(`trick:${day}`);
  const k = 2 + Math.floor(rng() * 4); // 2..5
  const result = 3 + Math.floor(rng() * 17); // 3..19
  return { k, add: k * result, result };
}

/** Whether what the player typed matches the end of the trick (digits only, no sign). */
export function trickAnswerOk(trick: MindTrick, typed: string): boolean {
  const v = typed.trim();
  return /^\d{1,3}$/.test(v) && Number(v) === trick.result;
}
