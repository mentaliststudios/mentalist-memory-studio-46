import { shuffle } from "@/lib/lessons/text";

import type { Random, TrainingLevel } from "./exercises";

/* ---------- Card Match: flip two cards, find every pair ---------- */

export const MATCH_LEVELS: Record<TrainingLevel, { pairs: number }> = {
  Beginner: { pairs: 4 },
  Intermediate: { pairs: 6 },
  Advanced: { pairs: 8 },
  Expert: { pairs: 10 },
};

/** Plain symbols that look different at a glance. Nothing here needs translating. */
export const SYMBOLS = [
  "🍎",
  "🍌",
  "🍇",
  "🍓",
  "🍒",
  "🍉",
  "🥕",
  "🌽",
  "🍄",
  "🌵",
  "🌸",
  "🌻",
  "🍀",
  "🌙",
  "⭐",
  "☀️",
  "🌈",
  "⚡",
  "🔥",
  "❄️",
  "🐶",
  "🐱",
  "🐸",
  "🐧",
  "🦊",
  "🐼",
  "🐙",
  "🦋",
  "🐢",
  "🦉",
  "🚗",
  "🚲",
  "✈️",
  "🚀",
  "⛵",
  "🏠",
  "🔔",
  "🔑",
  "🎈",
  "🎁",
  "🎸",
  "🥁",
  "📚",
  "✏️",
  "⚽",
  "🎲",
  "💎",
  "👑",
  "🧩",
  "🎯",
] as const;

export interface Card {
  /** Unique per card, so two cards with the same symbol are still different cards. */
  id: number;
  symbol: string;
}

/** Two cards per pair, shuffled. */
export function makeDeck(pairs: number, random: Random = Math.random): Card[] {
  const symbols = shuffle(SYMBOLS, random).slice(0, Math.min(pairs, SYMBOLS.length));
  return shuffle(
    symbols.flatMap((symbol) => [symbol, symbol]),
    random,
  ).map((symbol, id) => ({ id, symbol }));
}

/** Score: every pair counts once, every wrong try adds to the total. */
export function matchResult(pairs: number, misses: number) {
  return { correct: pairs, total: pairs + misses };
}

export function matchColumns(cards: number): number {
  return cards <= 12 ? 4 : cards <= 20 ? 5 : 6;
}

/* ---------- What's Missing: study a set, then spot the one that disappeared ---------- */

export const MISSING_LEVELS: Record<
  TrainingLevel,
  { count: number; studyMs: number; rounds: number }
> = {
  Beginner: { count: 4, studyMs: 6000, rounds: 5 },
  Intermediate: { count: 6, studyMs: 8000, rounds: 5 },
  Advanced: { count: 8, studyMs: 9000, rounds: 6 },
  Expert: { count: 11, studyMs: 10000, rounds: 8 },
};

export interface MissingRound {
  /** Everything that was shown while studying. */
  all: string[];
  missing: string;
  /** What is still on the table at question time, in a new order. */
  remaining: string[];
  /** The missing word and three others that were not shown. */
  options: string[];
}

export function makeMissingRound(
  count: number,
  pool: readonly string[],
  random: Random = Math.random,
): MissingRound {
  const picked = shuffle(pool, random);
  const all = picked.slice(0, count);
  const decoys = picked.slice(count, count + 3);
  const missing = all[Math.floor(random() * all.length)] ?? "";
  return {
    all,
    missing,
    remaining: shuffle(
      all.filter((w) => w !== missing),
      random,
    ),
    options: shuffle([missing, ...decoys], random),
  };
}
