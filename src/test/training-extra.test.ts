import { describe, expect, it } from "vitest";

import { WORD_POOL } from "@/lib/training/exercises";
import {
  makeDeck,
  makeMissingRound,
  matchColumns,
  matchResult,
  SYMBOLS,
} from "@/lib/training/extra";
import { matchTier, missingTier } from "@/lib/training/tiers";

describe("card match", () => {
  it("builds a deck with exactly two cards per symbol", () => {
    for (const pairs of [4, 8, 15]) {
      const deck = makeDeck(pairs);
      expect(deck).toHaveLength(pairs * 2);
      const counts = new Map<string, number>();
      deck.forEach((c) => counts.set(c.symbol, (counts.get(c.symbol) ?? 0) + 1));
      expect([...counts.values()].every((n) => n === 2)).toBe(true);
      expect(new Set(deck.map((c) => c.id)).size).toBe(deck.length);
    }
  });

  it("never asks for more pairs than there are symbols", () => {
    for (let t = 1; t <= 60; t++) expect(matchTier(t).pairs).toBeLessThanOrEqual(SYMBOLS.length);
  });

  it("scores misses against the player and fits the grid", () => {
    expect(matchResult(6, 0)).toEqual({ correct: 6, total: 6 });
    expect(matchResult(6, 3)).toEqual({ correct: 6, total: 9 });
    expect(matchColumns(8)).toBe(4);
    expect(matchColumns(30)).toBe(6);
  });
});

describe("what's missing", () => {
  it("removes exactly one shown word and offers it among options that were not shown", () => {
    for (let t = 1; t <= 40; t++) {
      const { count } = missingTier(t);
      const round = makeMissingRound(count, WORD_POOL);
      expect(round.all).toHaveLength(count);
      expect(round.remaining).toHaveLength(count - 1);
      expect(round.remaining).not.toContain(round.missing);
      expect(round.options).toHaveLength(4);
      expect(round.options).toContain(round.missing);
      const others = round.options.filter((o) => o !== round.missing);
      expect(others.every((o) => !round.all.includes(o))).toBe(true);
      expect(new Set(round.options).size).toBe(4);
    }
  });
});
