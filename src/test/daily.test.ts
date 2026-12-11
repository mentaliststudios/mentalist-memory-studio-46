import { describe, expect, it } from "vitest";

import type { CompletedSession } from "@/lib/data/activity";
import {
  completedDailyDays,
  dailyCategories,
  dailyDoneOn,
  dailyLabel,
  dailyPlan,
  dailyStreak,
  isDailyDifficulty,
} from "@/lib/training/daily";

const ids = ["visual", "sequence", "words", "association", "pattern", "names"];

const daily = (key: string, day: string): CompletedSession => ({
  id: `${key}-${day}`,
  activity_key: key,
  session_type: "training",
  difficulty: dailyLabel(2),
  completed_at: `${day}T12:00:00Z`,
  duration_seconds: 30,
  total_items: 10,
  correct_items: 8,
});

describe("daily workout", () => {
  it("picks the same three different games for the same date", () => {
    const a = dailyCategories("2026-12-10", ids);
    expect(a).toEqual(dailyCategories("2026-12-10", ids));
    expect(new Set(a).size).toBe(3);
    expect(a.every((id) => ids.includes(id))).toBe(true);
  });

  it("changes across dates so every game shows up over time", () => {
    const seen = new Set<string>();
    for (let d = 1; d <= 28; d++) {
      dailyCategories(`2026-11-${String(d).padStart(2, "0")}`, ids).forEach((x) => seen.add(x));
    }
    expect(seen.size).toBe(ids.length);
  });

  it("uses at least tier 1 and marks finished games", () => {
    const plan = dailyPlan(
      "2026-12-10",
      ids,
      () => 0,
      new Set([dailyCategories("2026-12-10", ids)[0]]),
    );
    expect(plan.every((p) => p.tier === 1)).toBe(true);
    expect(plan.filter((p) => p.done)).toHaveLength(1);
  });

  it("only counts Daily sessions", () => {
    expect(isDailyDifficulty("Daily 3")).toBe(true);
    expect(isDailyDifficulty("Tier 3")).toBe(false);
    expect(isDailyDifficulty(null)).toBe(false);
  });

  it("completes a day only when all three games are done, and counts the streak", () => {
    const day = (n: number) => `2026-12-0${n}`;
    const sessions: CompletedSession[] = [];
    for (const n of [7, 8]) {
      for (const id of dailyCategories(day(n), ids)) sessions.push(daily(id, day(n)));
    }
    // Day 9 is only partly done.
    sessions.push(daily(dailyCategories(day(9), ids)[0], day(9)));
    expect(dailyDoneOn(sessions, day(9), "UTC").size).toBe(1);
    const complete = completedDailyDays(sessions, ids, "UTC");
    expect([...complete].sort()).toEqual([day(7), day(8)]);
    expect(dailyStreak(complete, day(9))).toBe(2); // today still open, yesterday counts
    expect(dailyStreak(complete, "2026-12-10")).toBe(0); // a missed day resets it
  });
});

describe("daily points", () => {
  it("adds the best score of each Daily game that day, capped at 300", async () => {
    const { dailyPoints } = await import("@/lib/training/daily");
    const mk = (key: string, correct: number): CompletedSession => ({
      ...daily(key, "2026-12-10"),
      id: `${key}${correct}`,
      correct_items: correct,
      total_items: 10,
    });
    const list = [mk("visual", 5), mk("visual", 9), mk("words", 7), daily("names", "2026-12-09")];
    expect(dailyPoints(list, "2026-12-10", "UTC")).toBe(90 + 70);
    expect(dailyPoints([], "2026-12-10", "UTC")).toBe(0);
  });
});
