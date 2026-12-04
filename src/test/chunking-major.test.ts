import { describe, expect, it } from "vitest";

import { CHUNK_PLAN, chunkDigits, compareDigits, makeDigits } from "@/lib/lessons/chunking";
import { WORDS, buildQuiz, majorDigits } from "@/lib/lessons/majorSystem";

describe("chunking helpers", () => {
  it("makes digit strings of the requested length from a random source", () => {
    expect(makeDigits(5, () => 0.55)).toBe("55555");
    expect(makeDigits(7)).toMatch(/^\d{7}$/);
  });

  it("splits into the planned groups, and every plan adds up", () => {
    expect(chunkDigits("4155550199", [3, 3, 4])).toEqual(["415", "555", "0199"]);
    expect(chunkDigits("1234567", null)).toEqual(["1234567"]);
    for (const round of CHUNK_PLAN) {
      if (round.sizes) expect(round.sizes.reduce((a, b) => a + b, 0)).toBe(round.length);
    }
  });

  it("compares answers digit by digit, ignoring spaces", () => {
    expect(compareDigits("415 555", "415555")).toMatchObject({ exact: true, correct: 6 });
    expect(compareDigits("4155", "415555").states).toEqual([
      "ok",
      "ok",
      "ok",
      "ok",
      "missing",
      "missing",
    ]);
    expect(compareDigits("415999", "415555")).toMatchObject({ exact: false, correct: 3 });
  });
});

describe("Major System", () => {
  it("every word in the bank really encodes its number", () => {
    for (const { word, digits } of WORDS) expect(majorDigits(word)).toBe(digits);
  });

  it("builds a quiz whose options include exactly one right answer, with no duplicates", () => {
    const quiz = buildQuiz();
    expect(quiz.length).toBe(9);
    for (const q of quiz) {
      expect(q.options.length).toBe(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options.filter((o) => o === q.answer)).toHaveLength(1);
    }
  });
});
