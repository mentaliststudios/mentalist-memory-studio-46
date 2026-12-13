import { describe, expect, it } from "vitest";

import { aggregateScores, standingOf } from "@/lib/data/leaderboardMath";
import { RANK_FROM_LEVEL, rankForLevel } from "@/lib/achievements";

describe("leaderboard math", () => {
  const rows = [
    { userId: "a", nickname: "Ana", score: 100 },
    { userId: "b", nickname: "Bob", score: 150 },
    { userId: "a", nickname: "Ana", score: 80 },
    { userId: "c", nickname: "Cy", score: 180 },
  ];

  it("adds each person's days and sorts, ties by nickname", () => {
    const totals = aggregateScores(rows);
    expect(totals.map((r) => [r.nickname, r.score])).toEqual([
      ["Ana", 180],
      ["Cy", 180],
      ["Bob", 150],
    ]);
  });

  it("does not change the rows it is given", () => {
    aggregateScores(rows);
    expect(rows[0].score).toBe(100);
  });

  it("tells the place and the points needed to pass the next person", () => {
    const totals = aggregateScores(rows);
    expect(standingOf(totals, "b")).toEqual({
      position: 3,
      toPass: { points: 31, nickname: "Cy" },
    });
    expect(standingOf(totals, "a")).toEqual({ position: 1, toPass: null });
    expect(standingOf(totals, "zzz")).toEqual({ position: null, toPass: null });
  });
});

describe("rank titles", () => {
  it("unlocks each title at its level and never goes backwards", () => {
    expect(rankForLevel(1)).toBe(0);
    expect(rankForLevel(2)).toBe(1);
    expect(rankForLevel(4)).toBe(2);
    expect(rankForLevel(5)).toBe(3);
    expect(rankForLevel(40)).toBe(RANK_FROM_LEVEL.length - 1);
    expect(rankForLevel(999)).toBe(RANK_FROM_LEVEL.length - 1);
    for (let l = 2; l < 60; l++)
      expect(rankForLevel(l)).toBeGreaterThanOrEqual(rankForLevel(l - 1));
  });
});
