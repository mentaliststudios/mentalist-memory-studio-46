import { describe, expect, it } from "vitest";

import type { CompletedSession } from "@/lib/data/activity";
import {
  WEEKLY_COUNT,
  daysLeftInWeek,
  summarizeWeekly,
  weekStart,
  weeklyChallenges,
} from "@/lib/training/weekly";

const IDS = [
  "visual",
  "sequence",
  "words",
  "association",
  "pattern",
  "names",
  "match",
  "missing",
  "order",
  "codes",
  "story",
  "count",
  "reverse",
];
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

describe("weekly challenges", () => {
  it("weeks start on Monday and count the days left", () => {
    expect(weekStart("2026-12-13")).toBe("2026-12-07"); // Sunday -> Monday before
    expect(weekStart("2026-12-07")).toBe("2026-12-07");
    expect(daysLeftInWeek("2026-12-07")).toBe(7);
    expect(daysLeftInWeek("2026-12-13")).toBe(1);
  });

  it("picks the same three different challenges for a given week", () => {
    const a = weeklyChallenges("2026-12-07");
    expect(a).toHaveLength(WEEKLY_COUNT);
    expect(new Set(a.map((c) => c.kind)).size).toBe(WEEKLY_COUNT);
    expect(weeklyChallenges("2026-12-07")).toEqual(a);
    const kinds = new Set<string>();
    for (let i = 0; i < 20; i++)
      weeklyChallenges(`2026-0${(i % 9) + 1}-0${(i % 7) + 1}`).forEach((c) => kinds.add(c.kind));
    expect(kinds.size).toBeGreaterThan(3);
  });

  it("starts empty and clears the week once every goal is reached", () => {
    const empty = summarizeWeekly([], IDS, "UTC", "2026-12-09");
    expect(empty.weeksCleared).toBe(0);
    expect(empty.currentCleared).toBe(false);
    expect(empty.current.every((p) => p.value === 0 && !p.done)).toBe(true);

    // Plenty of varied, perfect, long practice on every day of the week beats any target.
    const busy: CompletedSession[] = [];
    for (let d = 7; d <= 13; d++) {
      for (const id of IDS)
        busy.push(
          session(`2026-12-${String(d).padStart(2, "0")}T12:00:00Z`, {
            activity_key: id,
            duration_seconds: 600,
            difficulty: "Daily 1",
          }),
        );
    }
    const summary = summarizeWeekly(busy, IDS, "UTC", "2026-12-13");
    expect(summary.currentCleared).toBe(true);
    expect(summary.weeksCleared).toBe(1);
    expect(summary.weekStreak).toBe(1);
    expect(summary.current.every((p) => p.done)).toBe(true);
  });

  it("counts consecutive cleared weeks, and keeps last week's streak while this week is open", () => {
    const sessions: CompletedSession[] = [];
    for (const week of ["2026-11-23", "2026-11-30"]) {
      for (let d = 0; d < 7; d++) {
        const day = new Date(`${week}T12:00:00Z`);
        day.setUTCDate(day.getUTCDate() + d);
        for (const id of IDS)
          sessions.push(
            session(day.toISOString(), {
              activity_key: id,
              duration_seconds: 600,
              difficulty: "Daily 1",
            }),
          );
      }
    }
    const summary = summarizeWeekly(sessions, IDS, "UTC", "2026-12-08");
    expect(summary.weeksCleared).toBe(2);
    expect(summary.weekStreak).toBe(2);
    expect(summary.currentCleared).toBe(false);
  });
});
