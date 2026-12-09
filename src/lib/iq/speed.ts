import { shuffle, type Rng } from "./types";

/** Processing speed, like a symbol-search subtest: is the target in the row? As many as you can in a short time. */
export const SPEED_SECONDS = 45;
/** Net correct answers (right minus wrong) that count as 100 on this practice scale. */
export const SPEED_REFERENCE = 22;

export const SPEED_SYMBOLS = ["◐", "◑", "◒", "◓", "▤", "▥", "▧", "▨", "⬒", "⬓", "✢", "✣"];

export interface SpeedTrial {
  target: string;
  row: string[];
  present: boolean;
}

export function makeSpeedTrial(rng: Rng): SpeedTrial {
  const symbols = shuffle(SPEED_SYMBOLS, rng);
  const target = symbols[0];
  const present = rng() < 0.5;
  const others = symbols.slice(1, present ? 5 : 6);
  const row = present ? shuffle([target, ...others], rng) : others;
  return { target, row, present };
}

export function speedIndex(correct: number, wrong: number): number {
  const net = Math.max(0, correct - wrong);
  return Math.min(100, Math.round((net / SPEED_REFERENCE) * 100));
}
