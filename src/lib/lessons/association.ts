import { normalizeText, shuffle } from "./text";

/** Visual Association practice: link two words in one vivid scene, then recall the partner. */
export interface WordPair {
  cue: string;
  partner: string;
}

export const PAIR_POOL: WordPair[] = [
  { cue: "Key", partner: "Ocean" },
  { cue: "Lemon", partner: "Piano" },
  { cue: "Bridge", partner: "Penguin" },
  { cue: "Candle", partner: "Elephant" },
  { cue: "Rocket", partner: "Cheese" },
  { cue: "Mirror", partner: "Tiger" },
  { cue: "Umbrella", partner: "Guitar" },
  { cue: "Clock", partner: "Volcano" },
];

export const PAIRS_PER_SESSION = 4;
export const MIN_SCENE_WORDS = 4;

export function pickPairs(
  random: () => number = Math.random,
  pool: WordPair[] = PAIR_POOL,
): WordPair[] {
  return shuffle(pool, random).slice(0, PAIRS_PER_SESSION);
}

export type SceneProblem = "short" | "missing-cue" | "missing-partner";

/** A scene must be a real sentence that contains both words (plurals and accents are fine). */
export function sceneProblem(scene: string, pair: WordPair): SceneProblem | null {
  const text = normalizeText(scene);
  if (text.split(" ").filter(Boolean).length < MIN_SCENE_WORDS) return "short";
  if (!text.includes(normalizeText(pair.cue))) return "missing-cue";
  if (!text.includes(normalizeText(pair.partner))) return "missing-partner";
  return null;
}

export function isSameWord(answer: string, expected: string): boolean {
  return normalizeText(answer) === normalizeText(expected);
}
