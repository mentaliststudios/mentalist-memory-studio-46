import { describe, expect, it } from "vitest";

import { CALC_QUESTIONS, buildCalc, isCorrect, makeCalcQuestion } from "@/lib/skills/calc";
import {
  COLOR_COUNT,
  SHAPE_COUNT,
  changeScene,
  makeScene,
  type Rng,
} from "@/lib/skills/observation";
import { emptyBest, parseBest, recordBest } from "@/lib/skills/progress";

function seeded(seed: number): Rng {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("observation scenes", () => {
  it("changes exactly one cell, and it really is different", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const rng = seeded(seed);
      const scene = makeScene(4, rng);
      expect(scene).toHaveLength(16);
      const { scene: next, index } = changeScene(scene, rng);
      const diff = next.map((c, i) => i).filter((i) => next[i] !== scene[i]);
      expect(diff).toEqual([index]);
      expect(next[index]).not.toEqual(scene[index]);
      expect(next[index].shape).toBeLessThan(SHAPE_COUNT);
      expect(next[index].color).toBeLessThan(COLOR_COUNT);
    }
  });
});

describe("mental calculation", () => {
  it("makes 10 questions whose stored answer matches the text", () => {
    for (const level of ["easy", "medium", "hard"] as const) {
      for (let seed = 1; seed <= 100; seed++) {
        const qs = buildCalc(level, seeded(seed));
        expect(qs).toHaveLength(CALC_QUESTIONS);
        for (const q of qs) {
          const [a, op, b] = q.text.split(" ");
          const x = Number(a);
          const y = Number(b);
          const expected = op === "+" ? x + y : op === "−" ? x - y : x * y;
          expect(q.answer).toBe(expected);
          expect(q.answer).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it("checks typed answers strictly", () => {
    const q = makeCalcQuestion("easy", seeded(1));
    expect(isCorrect(q, String(q.answer))).toBe(true);
    expect(isCorrect(q, ` ${q.answer} `)).toBe(true);
    expect(isCorrect(q, "")).toBe(false);
    expect(isCorrect(q, `${q.answer}.5`)).toBe(false);
    expect(isCorrect(q, "abc")).toBe(false);
  });
});

describe("skill progress", () => {
  it("ignores corrupted storage and keeps only valid percentages", () => {
    expect(parseBest("{oops")).toEqual(emptyBest());
    expect(parseBest('{"calc":{"easy":120,"hard":50}}')).toEqual({
      observation: {},
      calc: { hard: 50 },
    });
  });

  it("only raises the best and flags a real improvement", () => {
    const first = recordBest(emptyBest(), "calc", "easy", 60);
    expect(first.isNew).toBe(false);
    const better = recordBest(first.best, "calc", "easy", 80);
    expect(better.isNew).toBe(true);
    expect(better.best.calc.easy).toBe(80);
    expect(recordBest(better.best, "calc", "easy", 40).best.calc.easy).toBe(80);
  });
});
