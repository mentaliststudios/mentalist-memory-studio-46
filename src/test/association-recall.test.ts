import { describe, expect, it } from "vitest";

import {
  isSameWord,
  PAIR_POOL,
  PAIRS_PER_SESSION,
  pickPairs,
  sceneProblem,
} from "@/lib/lessons/association";
import { answerRecall, isCorrectAnswer, RECALL_FACTS, startRecall } from "@/lib/lessons/recall";
import { normalizeText, shuffle } from "@/lib/lessons/text";

const pair = { cue: "Key", partner: "Ocean" };

describe("visual association rules", () => {
  it("accepts a real scene that names both words (plurals, case, accents)", () => {
    expect(sceneProblem("A giant key unlocks the whole ocean", pair)).toBeNull();
    expect(sceneProblem("Tiny KEYS float on the OCEANS", pair)).toBeNull();
  });
  it("rejects short scenes and missing words", () => {
    expect(sceneProblem("key ocean", pair)).toBe("short");
    expect(sceneProblem("A giant door unlocks the whole ocean", pair)).toBe("missing-cue");
    expect(sceneProblem("A giant key unlocks the whole lake", pair)).toBe("missing-partner");
    expect(sceneProblem("", pair)).toBe("short");
  });
  it("compares partner words forgivingly", () => {
    expect(isSameWord("  ocean ", "Ocean")).toBe(true);
    expect(isSameWord("sea", "Ocean")).toBe(false);
  });
  it("picks distinct pairs", () => {
    const picked = pickPairs();
    expect(picked).toHaveLength(PAIRS_PER_SESSION);
    expect(new Set(picked.map((p) => p.cue)).size).toBe(PAIRS_PER_SESSION);
    expect(new Set(PAIR_POOL.map((p) => p.cue)).size).toBe(PAIR_POOL.length);
  });
});

describe("active recall rules", () => {
  it("accepts correct answers ignoring case, accents and punctuation", () => {
    expect(isCorrectAnswer("canberra.", RECALL_FACTS[0]!)).toBe(true);
    expect(isCorrectAnswer("Cervantes", RECALL_FACTS[4]!)).toBe(true);
    expect(isCorrectAnswer("Sydney", RECALL_FACTS[0]!)).toBe(false);
    expect(isCorrectAnswer("   ", RECALL_FACTS[0]!)).toBe(false);
  });
  it("sends a miss to the back of the queue and counts first-try hits only", () => {
    let s = startRecall(3);
    s = answerRecall(s, true); // 0 first try
    s = answerRecall(s, false); // 1 missed, goes to back
    expect(s.queue).toEqual([2, 1]);
    s = answerRecall(s, true); // 2 first try
    s = answerRecall(s, true); // 1 right on second try
    expect(s.queue).toEqual([]);
    expect(s.firstTry).toEqual([0, 2]);
    expect(s.missed).toEqual([1]);
  });
  it("ignores answers on an empty queue", () => {
    const s = startRecall(0);
    expect(answerRecall(s, true)).toBe(s);
  });
});

describe("text helpers", () => {
  it("normalizes and shuffles without losing items", () => {
    expect(normalizeText("  Ñandú, ÉL! ")).toBe("nandu el");
    const out = shuffle([1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});
