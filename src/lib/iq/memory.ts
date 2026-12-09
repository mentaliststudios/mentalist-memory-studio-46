import { shuffle, type Rng } from "./types";

/** Working memory, like the digit subtests of professional tests. */
export type DigitMode = "forward" | "backward" | "sort";

export interface DigitItem {
  mode: DigitMode;
  digits: number[];
  /** 1 (easy) to 6 (hard). */
  weight: number;
}

/** In order of difficulty: repeat, reverse, then put in order (which needs holding and re-arranging). */
const PLAN: { mode: DigitMode; length: number }[] = [
  { mode: "forward", length: 4 },
  { mode: "backward", length: 3 },
  { mode: "sort", length: 4 },
  { mode: "forward", length: 6 },
  { mode: "backward", length: 5 },
  { mode: "sort", length: 6 },
];

/** Digits 1–9 with no repeats at all, so "the same digit twice" is never part of the trick. */
function pickDigits(length: number, rng: Rng): number[] {
  return shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng).slice(0, length);
}

export function makeDigitItems(rng: Rng): DigitItem[] {
  return PLAN.map(({ mode, length }, i) => ({
    mode,
    digits: pickDigits(length, rng),
    weight: i + 1,
  }));
}

export function expectedDigits(item: DigitItem): number[] {
  if (item.mode === "forward") return item.digits;
  if (item.mode === "backward") return [...item.digits].reverse();
  return [...item.digits].sort((a, b) => a - b);
}

/** Only the digits count: spaces, commas and dashes are ignored, anything else makes it wrong. */
export function checkDigits(item: DigitItem, input: string): boolean {
  const cleaned = input.replace(/[\s,.\-–]/g, "");
  return /^\d+$/.test(cleaned) && cleaned === expectedDigits(item).join("");
}

/** How long each digit stays on screen, in milliseconds. */
export const DIGIT_SHOW_MS = 900;
export const DIGIT_GAP_MS = 250;
