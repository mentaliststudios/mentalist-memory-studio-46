import { describe, expect, it } from "vitest";

import type { CompletedSession } from "@/lib/data/activity";
import { currentStreak } from "@/lib/data/stats";
import { freezableDay, freezesLeft, parseFrozen } from "@/lib/goals/freeze";
import { goalProgress, parseGoal } from "@/lib/goals/goal";
import { weeklySummary } from "@/lib/goals/weekly";

const session = (day: string, correct = 8, total = 10, seconds = 120): CompletedSession => ({
  id: day + correct,
  activity_key: "visual",
  session_type: "training",
  completed_at: `${day}T12:00:00Z`,
  duration_seconds: seconds,
  total_items: total,
  correct_items: correct,
});

describe("daily goal", () => {
  it("only accepts the offered goals and caps progress", () => {
    expect(parseGoal(3)).toBe(3);
    expect(parseGoal(99)).toBe(2);
    expect(parseGoal("x")).toBe(2);
    expect(goalProgress(5, 3)).toMatchObject({ ratio: 1, reached: true });
    expect(goalProgress(1, 4).ratio).toBe(0.25);
  });
});

describe("streak freeze", () => {
  const today = "2026-12-10";
  it("offers yesterday only when it was missed and a streak was alive", () => {
    const practiced = new Set(["2026-12-08", "2026-12-07"]);
    expect(freezableDay(practiced, [], today)).toBe("2026-12-09");
    expect(freezableDay(new Set(["2026-12-09"]), [], today)).toBeNull();
    expect(freezableDay(new Set(["2026-12-01"]), [], today)).toBeNull();
    expect(freezableDay(new Set(["2026-12-10", "2026-12-08"]), [], today)).toBeNull();
  });
  it("is limited per month and keeps the streak going", () => {
    expect(freezesLeft(["2026-12-02", "2026-12-03"], today)).toBe(0);
    expect(freezesLeft(["2026-11-02", "2026-11-03"], today)).toBe(2);
    const days = new Set(["2026-12-08", "2026-12-07", "2026-12-09"]); // 09 is frozen
    expect(currentStreak(days, today)).toBe(3);
    expect(parseFrozen(["2026-12-09", "bad", 3])).toEqual(["2026-12-09"]);
  });
});

describe("weekly summary", () => {
  it("compares this week with the last one", () => {
    // 2026-12-10 is a Thursday: this week starts Monday 12-07, last week 11-30.
    const list = [
      session("2026-12-07"),
      session("2026-12-08", 10, 10, 600),
      session("2026-12-02", 5, 10),
    ];
    const { thisWeek, lastWeek } = weeklySummary(list, "UTC", "2026-12-10");
    expect(thisWeek).toEqual({ sessions: 2, minutes: 12, days: 2, accuracy: 90 });
    expect(lastWeek).toEqual({ sessions: 1, minutes: 2, days: 1, accuracy: 50 });
  });
});
