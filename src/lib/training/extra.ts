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

/* ---------- Order Up: study words in order, then tap them back in that order ---------- */

export const ORDER_LEVELS: Record<
  TrainingLevel,
  { count: number; studyMs: number; rounds: number }
> = {
  Beginner: { count: 4, studyMs: 5000, rounds: 4 },
  Intermediate: { count: 5, studyMs: 6000, rounds: 4 },
  Advanced: { count: 7, studyMs: 7500, rounds: 4 },
  Expert: { count: 9, studyMs: 9000, rounds: 5 },
};

export interface OrderRound {
  /** The words in the order they were shown. */
  sequence: string[];
  /** The same words in a different order, to tap from. */
  shuffled: string[];
}

export function makeOrderRound(
  count: number,
  pool: readonly string[],
  random: Random = Math.random,
): OrderRound {
  const sequence = shuffle(pool, random).slice(0, count);
  let shuffled = shuffle(sequence, random);
  // With two or more words the tapping order must differ from the shown order.
  for (let tries = 0; sequence.length > 1 && tries < 20; tries++) {
    if (shuffled.some((word, i) => word !== sequence[i])) break;
    shuffled = shuffle(sequence, random);
  }
  return { sequence, shuffled };
}

/** Each position counts once: right on the first tap is a point, a wrong tap is a miss. */
export function orderResult(positions: number, misses: number) {
  return { correct: Math.max(0, positions - misses), total: positions };
}

/* ---------- Number Codes: learn word-and-number pairs, then recall the number ---------- */

export const CODES_LEVELS: Record<
  TrainingLevel,
  { pairs: number; studyMs: number; rounds: number }
> = {
  Beginner: { pairs: 3, studyMs: 7000, rounds: 2 },
  Intermediate: { pairs: 4, studyMs: 9000, rounds: 2 },
  Advanced: { pairs: 5, studyMs: 11000, rounds: 2 },
  Expert: { pairs: 7, studyMs: 14000, rounds: 2 },
};

export interface CodePair {
  word: string;
  /** Two digits, 10 to 99. */
  code: string;
}

export interface CodeQuestion {
  word: string;
  answer: string;
  options: string[];
}

export interface CodesRound {
  pairs: CodePair[];
  questions: CodeQuestion[];
}

const twoDigits = (random: Random) => String(10 + Math.floor(random() * 90));

export function makeCodesRound(
  pairCount: number,
  pool: readonly string[],
  random: Random = Math.random,
): CodesRound {
  const words = shuffle(pool, random).slice(0, pairCount);
  const used = new Set<string>();
  const pairs = words.map((word) => {
    let code = twoDigits(random);
    while (used.has(code)) code = twoDigits(random);
    used.add(code);
    return { word, code };
  });
  const questions = shuffle(pairs, random).map((pair) => {
    // The other codes of the round make the best wrong answers; random ones fill the gaps.
    const others = shuffle(
      pairs.filter((p) => p !== pair).map((p) => p.code),
      random,
    ).slice(0, 3);
    const options = new Set(others);
    while (options.size < 3) {
      const code = twoDigits(random);
      if (code !== pair.code) options.add(code);
    }
    return {
      word: pair.word,
      answer: pair.code,
      options: shuffle([pair.code, ...options], random),
    };
  });
  return { pairs, questions };
}

/* ---------- Short Story: read a mini-story, then answer questions about it ---------- */

export const STORY_LEVELS: Record<TrainingLevel, { stories: number; readMs: number }> = {
  Beginner: { stories: 2, readMs: 40000 },
  Intermediate: { stories: 2, readMs: 30000 },
  Advanced: { stories: 3, readMs: 24000 },
  Expert: { stories: 3, readMs: 18000 },
};

export interface StoryQuestionRound {
  /** Index of the question inside the story, used to find its translated text. */
  index: number;
  /** The options in display order, as indexes into the original option list (0 = right one). */
  order: number[];
}

export interface StoryRound {
  storyId: string;
  questions: StoryQuestionRound[];
}

/** Picks distinct stories and shuffles each question's options. Option 0 is always the answer. */
export function makeStoryRounds(
  stories: readonly { id: string; questions: readonly unknown[] }[],
  count: number,
  random: Random = Math.random,
): StoryRound[] {
  return shuffle(stories, random)
    .slice(0, count)
    .map((story) => ({
      storyId: story.id,
      questions: story.questions.map((_, index) => ({
        index,
        order: shuffle([0, 1, 2, 3], random),
      })),
    }));
}

/* ---------- Flash Count: dots flash on a grid, then say how many there were ---------- */

export const COUNT_GRID = 36;

export const COUNT_LEVELS: Record<
  TrainingLevel,
  { maxDots: number; flashMs: number; rounds: number }
> = {
  Beginner: { maxDots: 7, flashMs: 1800, rounds: 6 },
  Intermediate: { maxDots: 10, flashMs: 1500, rounds: 6 },
  Advanced: { maxDots: 14, flashMs: 1300, rounds: 7 },
  Expert: { maxDots: 18, flashMs: 1100, rounds: 8 },
};

export interface CountRound {
  /** Grid cells (0 to 35) that light up. */
  cells: number[];
  answer: number;
  options: number[];
}

export function makeCountRound(maxDots: number, random: Random = Math.random): CountRound {
  const max = Math.min(maxDots, COUNT_GRID);
  const answer = 3 + Math.floor(random() * (max - 2));
  const cells = shuffle(
    Array.from({ length: COUNT_GRID }, (_, i) => i),
    random,
  ).slice(0, answer);
  const options = new Set<number>([answer]);
  for (const step of shuffle([1, -1, 2, -2, 3, -3], random)) {
    if (options.size === 4) break;
    const value = answer + step;
    if (value >= 1) options.add(value);
  }
  return { cells, answer, options: shuffle([...options], random) };
}
