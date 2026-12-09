import { describe, expect, it } from "vitest";

import { LOGIC_QUESTIONS } from "@/config/reasoning";
import { nextHistory, parseHistory } from "@/lib/reasoning/history";
import {
  QUESTIONS_PER_KIND,
  bandFor,
  buildTest,
  makeNumberQuestion,
  makeShapeQuestion,
  scoreTest,
} from "@/lib/reasoning/questions";

/** Small repeatable random generator (mulberry32). */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("generated questions", () => {
  it("always have one correct option among distinct options", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const rng = seeded(seed);
      for (let d = 0; d < 4; d++) {
        for (const q of [makeNumberQuestion(d, rng), makeShapeQuestion(d, rng)]) {
          expect(q.options.length).toBeGreaterThanOrEqual(3);
          expect(new Set(q.options).size).toBe(q.options.length);
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThan(q.options.length);
        }
      }
    }
  });

  it("number answers follow the visible rule (sequences are consistent)", () => {
    const q = makeNumberQuestion(0, seeded(7));
    const [a, b, c] = q.sequence!.map(Number);
    expect(b - a).toBe(c - b);
    const step = b - a;
    expect(Number(q.options[q.answer])).toBe(Number(q.sequence![4]) + step);
  });

  it("shape cycles come round again", () => {
    const q = makeShapeQuestion(0, seeded(3));
    expect(q.options[q.answer]).toBe(q.sequence![q.sequence!.length - 2]);
  });
});

describe("buildTest and scoring", () => {
  it("builds 4 questions of each kind with a valid logic bank", () => {
    const test = buildTest(seeded(11));
    expect(test).toHaveLength(QUESTIONS_PER_KIND * 3);
    for (const kind of ["numbers", "shapes", "logic"] as const) {
      expect(test.filter((q) => q.kind === kind)).toHaveLength(QUESTIONS_PER_KIND);
    }
    for (const q of LOGIC_QUESTIONS) {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
    }
  });

  it("scores right, wrong and skipped answers", () => {
    const test = buildTest(seeded(5));
    const perfect = scoreTest(
      test,
      test.map((q) => q.answer),
    );
    expect(perfect).toMatchObject({ correct: 12, total: 12, percent: 100, band: "exceptional" });
    const none = scoreTest(
      test,
      test.map(() => null),
    );
    expect(none).toMatchObject({ correct: 0, percent: 0, band: "warmup" });
    expect(perfect.byKind.logic).toEqual({ correct: 4, total: 4 });
  });

  it("maps percentages to bands", () => {
    expect(bandFor(0)).toBe("warmup");
    expect(bandFor(34)).toBe("warmup");
    expect(bandFor(35)).toBe("solid");
    expect(bandFor(60)).toBe("sharp");
    expect(bandFor(85)).toBe("exceptional");
  });
});

describe("history", () => {
  it("ignores corrupted storage", () => {
    expect(parseHistory(null)).toBeNull();
    expect(parseHistory("{oops")).toBeNull();
    expect(parseHistory('{"best":150,"last":1,"attempts":1}')).toBeNull();
    expect(parseHistory('{"best":50,"last":40,"attempts":2}')).toEqual({
      best: 50,
      last: 40,
      attempts: 2,
    });
  });

  it("keeps the best and counts attempts", () => {
    const first = nextHistory(null, 50);
    expect(first).toEqual({ best: 50, last: 50, attempts: 1 });
    expect(nextHistory(first, 30)).toEqual({ best: 50, last: 30, attempts: 2 });
  });
});
