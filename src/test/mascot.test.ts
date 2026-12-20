import { describe, expect, it } from "vitest";

import { lineIndex, MASCOT_LINES, noxMood, noxShows } from "@/lib/mascot";

describe("mascot variety", () => {
  it("shows up on some visits, not all", () => {
    const shown = Array.from({ length: 200 }, (_, i) => noxShows(`/x:2026-12-19:${i}`)).filter(
      Boolean,
    );
    expect(shown.length).toBeGreaterThan(40);
    expect(shown.length).toBeLessThan(140);
  });

  it("is stable for the same seed and varies across seeds", () => {
    expect(noxMood("a")).toBe(noxMood("a"));
    const lines = new Set(Array.from({ length: 50 }, (_, i) => lineIndex("page", `p${i}`)));
    expect(lines.size).toBeGreaterThan(3);
    for (const n of lines) expect(n).toBeLessThanOrEqual(MASCOT_LINES.page);
  });
});
