import { describe, expect, it } from "vitest";

import type { CompletedSession } from "@/lib/data/activity";
import { bestLeagueIndex, leagueFor, sessionPoints, weekPoints } from "@/lib/training/league";
import { dailyQuests, questProgress, QUEST_COUNT } from "@/lib/training/quests";

let n = 0;
const session = (iso: string, over: Partial<CompletedSession> = {}): CompletedSession => ({
  id: `s${n++}`,
  activity_key: "visual",
  session_type: "training",
  difficulty: "Beginner",
  completed_at: iso,
  duration_seconds: 120,
  total_items: 10,
  correct_items: 10,
  ...over,
});

describe("solo league", () => {
  it("places points in the right league and says how far the next one is", () => {
    expect(leagueFor(0)).toMatchObject({ id: "bronze", toNext: 100, ratio: 0 });
    expect(leagueFor(99).id).toBe("bronze");
    expect(leagueFor(100)).toMatchObject({ id: "silver", toNext: 150 });
    expect(leagueFor(700)).toMatchObject({ id: "diamond", toNext: null, ratio: 1 });
    expect(leagueFor(5000).id).toBe("diamond");
  });

  it("gives 20 points plus a point per minute", () => {
    expect(sessionPoints({ duration_seconds: 0 })).toBe(20);
    expect(sessionPoints({ duration_seconds: 185 })).toBe(23);
  });

  it("counts only the sessions of the given Monday-Sunday week", () => {
    const sessions = [
      session("2026-12-14T12:00:00Z"), // Monday
      session("2026-12-20T12:00:00Z"), // Sunday
      session("2026-12-21T12:00:00Z"), // next Monday
    ];
    expect(weekPoints(sessions, "UTC", "2026-12-14")).toBe(44);
    expect(bestLeagueIndex(sessions, "UTC")).toBe(0);
    const many = Array.from({ length: 6 }, () => session("2026-12-15T12:00:00Z"));
    expect(bestLeagueIndex(many, "UTC")).toBe(1);
  });
});

describe("daily quests", () => {
  it("are three different quests, fixed by the date", () => {
    const quests = dailyQuests("2026-12-14");
    expect(quests).toHaveLength(QUEST_COUNT);
    expect(new Set(quests.map((q) => q.kind)).size).toBe(QUEST_COUNT);
    expect(dailyQuests("2026-12-14")).toEqual(quests);
  });

  it("measure only today's sessions", () => {
    const sessions = [
      session("2026-12-14T10:00:00Z", { activity_key: "visual" }),
      session("2026-12-14T11:00:00Z", { activity_key: "words", correct_items: 5 }),
      session("2026-12-13T11:00:00Z"),
    ];
    for (let d = 1; d <= 30; d++) {
      const day = `2026-12-${String(d).padStart(2, "0")}`;
      for (const q of questProgress(sessions, "UTC", day)) {
        expect(q.value).toBeLessThanOrEqual(q.target);
      }
    }
    const today = questProgress(sessions, "UTC", "2026-12-14");
    for (const q of today) {
      if (q.kind === "sessions") expect(q.value).toBe(2);
      if (q.kind === "games") expect(q.value).toBe(2);
      if (q.kind === "accurate") expect(q.value).toBe(1);
    }
  });
});

import { divisionState, poolFor, rankIn, rivalsFor, settle } from "@/lib/training/division";

describe("divisions", () => {
  it("builds the same group of 20 every time", () => {
    const a = rivalsFor("2026-12-14", 2);
    expect(a).toHaveLength(19);
    expect(a).toEqual(rivalsFor("2026-12-14", 2));
    expect(new Set(a.map((r) => r.name)).size).toBe(19);
    expect(poolFor(100, "2026-12-14", 2, "You")).toHaveLength(20);
  });

  it("ranks you first with a huge score and last with the lowest", () => {
    expect(rankIn(100000, "2026-12-14", 0)).toBe(1);
    expect(rankIn(-1, "2026-12-14", 0)).toBe(20);
  });

  it("promotes the top 5, demotes the bottom 5, and never below Bronze or above Diamond", () => {
    expect(settle(0, 50, 5)).toEqual({ to: 1, outcome: "up" });
    expect(settle(3, 50, 16)).toEqual({ to: 2, outcome: "down" });
    expect(settle(0, 50, 20)).toEqual({ to: 0, outcome: "stay" });
    expect(settle(7, 500, 1)).toEqual({ to: 7, outcome: "stay" });
    expect(settle(4, 0, 20)).toEqual({ to: 4, outcome: "rest" });
  });

  it("replays finished weeks from the sessions and starts at Bronze", () => {
    expect(divisionState([], "UTC", "2026-12-16")).toMatchObject({ current: 0, history: [] });
    const big = Array.from({ length: 40 }, () => session("2026-12-01T12:00:00Z"));
    const state = divisionState(big, "UTC", "2026-12-16");
    expect(state.history[0]).toMatchObject({ week: "2026-11-30", from: 0, to: 1, outcome: "up" });
    expect(state.current).toBeGreaterThanOrEqual(1);
  });
});
