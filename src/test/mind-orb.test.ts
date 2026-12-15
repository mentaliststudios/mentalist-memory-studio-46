import { describe, expect, it } from "vitest";

import { ORB_MAX_STAGE, orbStage } from "@/components/achievements/MindOrb";
import { RANK_FROM_LEVEL } from "@/lib/achievements";

describe("mind orb", () => {
  it("grows with the title, never past its last stage", () => {
    expect(orbStage(0)).toBe(0);
    expect(orbStage(1)).toBe(0);
    expect(orbStage(2)).toBe(1);
    expect(orbStage(RANK_FROM_LEVEL.length - 1)).toBe(ORB_MAX_STAGE);
    expect(orbStage(99)).toBe(ORB_MAX_STAGE);
    expect(orbStage(-3)).toBe(0);
  });
});
