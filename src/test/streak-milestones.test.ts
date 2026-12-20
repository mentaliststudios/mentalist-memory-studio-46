import { describe, expect, it } from "vitest";

import { milestoneFor, newMilestone } from "@/lib/streakMilestones";

describe("streak milestones", () => {
  it("finds the highest milestone reached", () => {
    expect([0, 2, 3, 6, 7, 29, 30, 400].map(milestoneFor)).toEqual([0, 0, 3, 3, 7, 21, 30, 365]);
  });

  it("celebrates only when a higher milestone is passed", () => {
    expect(newMilestone(0, 3)).toBe(3);
    expect(newMilestone(3, 5)).toBeNull();
    expect(newMilestone(3, 7)).toBe(7);
    expect(newMilestone(30, 12)).toBeNull();
  });
});
