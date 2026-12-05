import { describe, expect, it } from "vitest";

import {
  ASSOCIATION_LEVELS,
  ASSOCIATION_POOL,
  combine,
  makeSequence,
  parseWords,
  percent,
  pickCells,
  pickPairs,
  pickWords,
  scoreCells,
  scoreSequence,
  scoreWords,
  SEQUENCE_LEVELS,
  VISUAL_LEVELS,
  WORD_LEVELS,
  WORD_POOL,
} from "@/lib/training/exercises";

describe("visual memory", () => {
  it("picks distinct cells inside the grid, for every level", () => {
    for (const cfg of Object.values(VISUAL_LEVELS)) {
      const cells = pickCells(cfg.size, cfg.lit);
      expect(cells).toHaveLength(cfg.lit);
      expect(new Set(cells).size).toBe(cfg.lit);
      expect(Math.max(...cells)).toBeLessThan(cfg.size * cfg.size);
    }
  });
  it("scores hits minus false alarms, never below zero", () => {
    expect(scoreCells([1, 2, 3], [1, 2, 3])).toMatchObject({ correct: 3, total: 3 });
    expect(scoreCells([1, 2, 9], [1, 2, 3])).toMatchObject({ hits: 2, falseAlarms: 1, correct: 1 });
    expect(scoreCells([0, 1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3]).correct).toBe(0);
    expect(scoreCells([], [1, 2, 3]).correct).toBe(0);
    expect(scoreCells([2, 2, 2], [2]).correct).toBe(1);
  });
});

describe("sequence memory", () => {
  it("makes digit strings of the requested length", () => {
    expect(makeSequence(7)).toMatch(/^\d{7}$/);
    for (const cfg of Object.values(SEQUENCE_LEVELS)) expect(cfg.lengths.length).toBeGreaterThan(0);
  });
  it("scores forward and backward answers", () => {
    expect(scoreSequence("12345", "12345", false)).toMatchObject({ correct: 5, exact: true });
    expect(scoreSequence("54321", "12345", true)).toMatchObject({ correct: 5, exact: true });
    expect(scoreSequence("12345", "12345", true).correct).toBe(1); // only the middle 3 matches
    expect(scoreSequence("12 34", "1234", false).exact).toBe(true);
    expect(scoreSequence("", "1234", false)).toMatchObject({ correct: 0, total: 4 });
  });
});

describe("word memory", () => {
  const words = ["lantern", "violin", "maple"];
  it("picks distinct words from the pool", () => {
    for (const cfg of Object.values(WORD_LEVELS)) {
      const picked = pickWords(cfg.count);
      expect(new Set(picked).size).toBe(cfg.count);
      expect(picked.every((w) => WORD_POOL.includes(w))).toBe(true);
    }
    expect(new Set(WORD_POOL).size).toBe(WORD_POOL.length);
  });
  it("parses words forgivingly", () => {
    expect(parseWords("Lantern, VIOLIN;  maple\nmaple")).toEqual(["lantern", "violin", "maple"]);
    expect(parseWords("   ")).toEqual([]);
  });
  it("forward: any order counts; extras and repeats don't", () => {
    expect(scoreWords("maple lantern", words, false)).toEqual({ correct: 2, total: 3 });
    expect(scoreWords("maple maple pencil", words, false).correct).toBe(1);
  });
  it("backward: only the reversed position counts", () => {
    expect(scoreWords("maple violin lantern", words, true).correct).toBe(3);
    expect(scoreWords("lantern violin maple", words, true).correct).toBe(1);
  });
});

describe("association challenge", () => {
  it("picks distinct pairs and the pool is large enough for every level", () => {
    for (const cfg of Object.values(ASSOCIATION_LEVELS)) {
      expect(ASSOCIATION_POOL.length).toBeGreaterThanOrEqual(cfg.pairs);
      const picked = pickPairs(cfg.pairs);
      expect(new Set(picked.map((p) => p.cue)).size).toBe(cfg.pairs);
    }
  });
});

describe("results", () => {
  it("combines rounds and computes percentages safely", () => {
    const r = combine(
      [
        { correct: 2, total: 3 },
        { correct: 1, total: 3 },
      ],
      { level: "x" },
    );
    expect(r).toMatchObject({ correct: 3, total: 6, details: { rounds: 2, level: "x" } });
    expect(percent(3, 6)).toBe(50);
    expect(percent(0, 0)).toBe(0);
  });
});
