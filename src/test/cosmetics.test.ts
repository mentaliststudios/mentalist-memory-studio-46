import { describe, expect, it } from "vitest";

import {
  FRAMES,
  frameColor,
  isUnlocked,
  parseEquipped,
  societyTier,
  TITLES,
} from "@/lib/goals/cosmetics";

const none = { streakBest: 0, divisionBest: 0, achievements: 0, level: 1, chestsOpened: 0 };

describe("cosmetics", () => {
  it("unlocks from stats and never unlocks event titles", () => {
    expect(isUnlocked(TITLES, "newcomer", none)).toBe(true);
    expect(isUnlocked(TITLES, "spark", none)).toBe(false);
    expect(isUnlocked(TITLES, "spark", { ...none, streakBest: 7 })).toBe(true);
    const all = { streakBest: 999, divisionBest: 7, achievements: 99, level: 99, chestsOpened: 99 };
    expect(isUnlocked(TITLES, "founder", all)).toBe(false);
    expect(isUnlocked(FRAMES, "div7", all)).toBe(true);
  });
  it("parses stored choices safely and finds frame colours", () => {
    expect(parseEquipped("x")).toEqual({ title: "newcomer", frame: "none" });
    expect(parseEquipped({ title: "hacked", frame: "streak30" })).toEqual({
      title: "newcomer",
      frame: "streak30",
    });
    expect(frameColor("none")).toBeNull();
    expect(frameColor("div3")).not.toBeNull();
  });
  it("places the streak society tiers", () => {
    expect(societyTier(5)).toEqual({ index: -1, next: 30 });
    expect(societyTier(100)).toEqual({ index: 1, next: 365 });
    expect(societyTier(400)).toEqual({ index: 2, next: null });
  });
});
