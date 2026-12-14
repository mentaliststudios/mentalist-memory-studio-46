import { describe, expect, it } from "vitest";

import {
  MAX_GOALS,
  MAX_TARGET,
  addGoal,
  clampTarget,
  parseGoals,
  removeGoal,
} from "@/lib/goals/custom";

describe("custom weekly goals", () => {
  it("keeps targets inside sensible limits", () => {
    expect(clampTarget("days", 20)).toBe(MAX_TARGET.days);
    expect(clampTarget("sessions", 0)).toBe(1);
    expect(clampTarget("minutes", 12.6)).toBe(13);
    expect(clampTarget("minutes", Number.NaN)).toBe(1);
  });

  it("adds goals, skipping duplicates and anything past the limit", () => {
    let goals = addGoal([], "sessions", 5, "a");
    goals = addGoal(goals, "sessions", 5, "b");
    expect(goals).toHaveLength(1);
    for (let i = 0; i < 10; i++) goals = addGoal(goals, "minutes", 10 + i, `m${i}`);
    expect(goals).toHaveLength(MAX_GOALS);
    expect(removeGoal(goals, "a")).toHaveLength(MAX_GOALS - 1);
  });

  it("reads stored data safely", () => {
    expect(parseGoals("nope")).toEqual([]);
    expect(
      parseGoals([
        { id: "ok", kind: "days", target: 99 },
        { id: "", kind: "days", target: 2 },
        { id: "x", kind: "nonsense", target: 2 },
        { id: "y", kind: "games", target: "3" },
        null,
      ]),
    ).toEqual([{ id: "ok", kind: "days", target: MAX_TARGET.days }]);
  });
});
