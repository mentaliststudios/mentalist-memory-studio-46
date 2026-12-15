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
