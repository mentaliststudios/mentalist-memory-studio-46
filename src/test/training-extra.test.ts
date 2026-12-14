import { describe, expect, it } from "vitest";

import { stories } from "@/config/stories";
import { WORD_POOL } from "@/lib/training/exercises";
import {
  makeCodesRound,
  makeDeck,
  makeMissingRound,
  makeOrderRound,
  makeStoryRounds,
  matchColumns,
  matchResult,
  orderResult,
  STORY_LEVELS,
  SYMBOLS,
} from "@/lib/training/extra";
import { codesTier, matchTier, missingTier, orderTier, storyTier } from "@/lib/training/tiers";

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

describe("order up", () => {
  it("shows N distinct words and a different tapping order", () => {
    for (let t = 1; t <= 40; t++) {
      const { count } = orderTier(t);
      const round = makeOrderRound(count, WORD_POOL);
      expect(round.sequence).toHaveLength(count);
      expect(new Set(round.sequence).size).toBe(count);
      expect([...round.shuffled].sort()).toEqual([...round.sequence].sort());
      expect(round.shuffled).not.toEqual(round.sequence);
      expect(count).toBeLessThanOrEqual(WORD_POOL.length);
    }
  });

  it("counts every wrong tap against the player", () => {
    expect(orderResult(5, 0)).toEqual({ correct: 5, total: 5 });
    expect(orderResult(5, 2)).toEqual({ correct: 3, total: 5 });
    expect(orderResult(3, 9)).toEqual({ correct: 0, total: 3 });
  });
});

describe("number codes", () => {
  it("gives every word its own two-digit code and a question with 4 different options", () => {
    for (let t = 1; t <= 40; t++) {
      const { pairs: n } = codesTier(t);
      const round = makeCodesRound(n, WORD_POOL);
      expect(round.pairs).toHaveLength(n);
      expect(new Set(round.pairs.map((p) => p.code)).size).toBe(n);
      expect(round.pairs.every((p) => /^[1-9]\d$/.test(p.code))).toBe(true);
      expect(round.questions).toHaveLength(n);
      for (const q of round.questions) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.answer);
        expect(round.pairs.find((p) => p.word === q.word)?.code).toBe(q.answer);
      }
    }
  });
});

describe("short story", () => {
  it("every story has 3 questions with 4 distinct options", () => {
    expect(stories.length).toBeGreaterThanOrEqual(6);
    for (const story of stories) {
      expect(story.questions).toHaveLength(3);
      for (const q of story.questions) expect(new Set(q.options).size).toBe(4);
    }
  });

  it("picks distinct stories and shuffles every option list", () => {
    for (const count of [2, 3]) {
      const rounds = makeStoryRounds(stories, count);
      expect(new Set(rounds.map((r) => r.storyId)).size).toBe(count);
      for (const r of rounds) {
        expect(r.questions).toHaveLength(3);
        for (const q of r.questions) expect([...q.order].sort()).toEqual([0, 1, 2, 3]);
      }
    }
  });

  it("never asks for more stories than exist, at any level or tier", () => {
    for (const level of Object.values(STORY_LEVELS))
      expect(level.stories).toBeLessThanOrEqual(stories.length);
    for (let t = 1; t <= 40; t++) expect(storyTier(t).stories).toBeLessThanOrEqual(stories.length);
  });
});
