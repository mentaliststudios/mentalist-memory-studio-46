import { describe, expect, it } from "vitest";

import type { CompletedSession } from "@/lib/data/activity";
import { summarizePractice } from "@/lib/data/summary";

const session = (activity_key: string, session_type: string, day: number): CompletedSession => ({
  id: `${activity_key}-${day}`,
  activity_key,
  session_type,
  completed_at: `2026-12-0${day}T12:00:00Z`,
  duration_seconds: 60,
  total_items: 4,
  correct_items: 3,
});

describe("progress summary", () => {
  const now = new Date("2026-12-03T15:00:00Z");

  it("counts method practices and reviews toward streak, time and explored techniques", () => {
    const sessions = [
      session("chunking", "practice", 3),
      session("active-recall", "review", 2),
      session("mnemonics", "practice", 1),
      session("chunking", "practice", 1),
      session("visual", "training", 1), // a training category, not a technique
    ];
    const summary = summarizePractice({ sessions, sessionCount: sessions.length }, "UTC", now);
    expect(summary.currentStreak).toBe(3);
    expect(summary.totalSeconds).toBe(300);
    expect(summary.techniquesPracticed).toBe(3);
  });

  it("is zero without sessions", () => {
    const summary = summarizePractice({ sessions: [], sessionCount: 0 }, "UTC", now);
    expect(summary.techniquesPracticed).toBe(0);
  });
});
