import { describe, expect, it } from "vitest";

import type { CompletedSession } from "@/lib/data/activity";
import { bestByLevel, recommendedLevel, starsFor, totalStars } from "@/lib/training/mastery";

const session = (
  key: string,
  difficulty: string | null,
  correct: number,
  total: number,
  type = "training",
): CompletedSession => ({
  id: `${key}${difficulty}${correct}`,
  activity_key: key,
  session_type: type,
  difficulty,
  completed_at: "2026-01-01T00:00:00Z",
  duration_seconds: 60,
  total_items: total,
  correct_items: correct,
});

describe("training mastery", () => {
  it("keeps the best score per level for the right category only", () => {
    const best = bestByLevel(
      [
        session("visual", "Beginner", 5, 10),
        session("visual", "Beginner", 8, 10),
        session("visual", "Intermediate", 3, 10),
        session("words", "Beginner", 10, 10),
        session("visual", null, 10, 10, "practice"),
      ],
      "visual",
    );
    expect(best).toEqual({ Beginner: 80, Intermediate: 30 });
  });

  it("maps scores to stars", () => {
    expect([undefined, 49, 50, 74, 75, 89, 90].map(starsFor)).toEqual([0, 0, 1, 1, 2, 2, 3]);
  });

  it("recommends the first level under 70%, then the hardest", () => {
    expect(recommendedLevel({})).toBe("Beginner");
    expect(recommendedLevel({ Beginner: 70 })).toBe("Intermediate");
    expect(recommendedLevel({ Beginner: 90, Intermediate: 69 })).toBe("Intermediate");
    expect(recommendedLevel({ Beginner: 90, Intermediate: 80, Advanced: 75 })).toBe("Expert");
    expect(recommendedLevel({ Beginner: 90, Intermediate: 80, Advanced: 60 })).toBe("Advanced");
  });

  it("sums stars", () => {
    expect(totalStars({ Beginner: 95, Intermediate: 60 })).toBe(4);
  });
});
