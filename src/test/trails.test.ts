import { describe, expect, it } from "vitest";

import { trails } from "@/config/trails";
import { trainingCategories } from "@/config/training";
import type { CompletedSession } from "@/lib/data/activity";
import { completedTrails, trailState } from "@/lib/training/trails";

const tierSession = (key: string, tier: number, correct = 8): CompletedSession => ({
  id: `${key}${tier}${correct}`,
  activity_key: key,
  session_type: "training",
  difficulty: `Tier ${tier}`,
  completed_at: "2026-12-10T10:00:00Z",
  duration_seconds: 30,
  total_items: 10,
  correct_items: correct,
});

describe("guided trails", () => {
  it("only use real games and sensible tiers", () => {
    const ids = new Set<string>(trainingCategories.map((c) => c.id));
    for (const trail of trails) {
      expect(trail.steps.length).toBeGreaterThan(0);
      for (const step of trail.steps) {
        expect(ids.has(step.category)).toBe(true);
        expect(step.tier).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("marks the first unfinished step as current and locks the rest", () => {
    const trail = trails[0]!;
    const state = trailState(trail, [tierSession("visual", 1)]);
    expect(state.steps[0]?.done).toBe(true);
    expect(state.steps[1]?.current).toBe(true);
    expect(state.steps.filter((s) => s.current)).toHaveLength(1);
    expect(state.complete).toBe(false);
  });

  it("does not count a tier cleared below 70%", () => {
    const state = trailState(trails[0]!, [tierSession("visual", 1, 6)]);
    expect(state.steps[0]?.done).toBe(false);
    expect(state.steps[0]?.current).toBe(true);
  });

  it("finishes when every step is cleared", () => {
    const trail = trails[0]!;
    const sessions = trail.steps.map((s) => tierSession(s.category, s.tier));
    expect(trailState(trail, sessions).complete).toBe(true);
    expect(completedTrails(trails, sessions)).toBe(1);
  });
});
