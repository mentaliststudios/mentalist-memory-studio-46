import { describe, expect, it } from "vitest";

import {
  ACHIEVEMENTS,
  evaluateAchievements,
  levelFor,
  type MetricValues,
} from "@/lib/achievements";

const zero: MetricValues = {
  sessions: 0,
  streak: 0,
  techniques: 0,
  palaces: 0,
  days: 0,
  minutes: 0,
  reviews: 0,
  perfect: 0,
  daily: 0,
  tier: 0,
  trails: 0,
  weeks: 0,
};

describe("achievements", () => {
  it("earns nothing without activity", () => {
    expect(evaluateAchievements(zero).some((a) => a.earned)).toBe(false);
  });

  it("earns by threshold and caps progress at the target", () => {
    const list = evaluateAchievements({ ...zero, sessions: 12, streak: 3 });
    const get = (id: string) => list.find((a) => a.id === id)!;
    expect(get("first-session").earned).toBe(true);
    expect(get("sessions-10").earned).toBe(true);
    expect(get("sessions-50").earned).toBe(false);
    expect(get("sessions-50").value).toBe(12);
    expect(get("streak-3").earned).toBe(true);
    expect(get("streak-7").earned).toBe(false);
    expect(get("first-session").value).toBe(1);
  });

  it("has unique ids", () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
  });

  it("starts at level 1 and levels up at 50 XP", () => {
    expect(levelFor(zero, 0)).toMatchObject({ level: 1, xp: 0, into: 0, span: 100 });
    expect(levelFor(zero, 0, 50).xp).toBe(50);
    const two = levelFor({ ...zero, minutes: 50 }, 0);
    expect(two.level).toBe(2);
    expect(two.into).toBe(0);
  });
});
