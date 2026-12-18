import { describe, expect, it } from "vitest";

import { isRival, rivalRows, weekKey, weeklyPlacementReward, withRivals } from "@/lib/data/rivals";
import { claimReward, EMPTY_WALLET } from "@/lib/goals/coins";

describe("rivals", () => {
  it("are stable for a day and clearly marked", () => {
    const a = rivalRows("week", "2026-12-18");
    expect(a).toEqual(rivalRows("week", "2026-12-18"));
    expect(a.every((r) => isRival(r.userId))).toBe(true);
  });

  it("keep points within the daily maximum", () => {
    for (const r of rivalRows("today", "2026-12-18")) expect(r.score).toBeLessThanOrEqual(300);
  });

  it("are merged highest first, real people ahead on ties", () => {
    const rows = withRivals([{ userId: "u", nickname: "me", score: 99999 }], "today", "2026-12-18");
    expect(rows[0]?.userId).toBe("u");
    for (let i = 1; i < rows.length; i++)
      expect(rows[i - 1]!.score).toBeGreaterThanOrEqual(rows[i]!.score);
  });
});

describe("weekly placement reward", () => {
  it("pays by place", () => {
    expect([1, 2, 3, 4, 10, 11].map(weeklyPlacementReward)).toEqual([60, 40, 40, 20, 20, 0]);
    expect(weeklyPlacementReward(null)).toBe(0);
  });

  it("can be claimed once per week key", () => {
    const k = weekKey("2026-12-18");
    const w = claimReward(EMPTY_WALLET, k, 40);
    expect(w?.bonus).toBe(40);
    expect(claimReward(w!, k, 40)).toBeNull();
    expect(weekKey("2026-12-19")).toBeTypeOf("string");
  });
});
