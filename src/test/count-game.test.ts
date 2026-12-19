import { describe, expect, it } from "vitest";

import { makeCountRound } from "@/lib/training/extra";
import { countTier } from "@/lib/training/tiers";

describe("Flash Count rounds", () => {
  it("light as many distinct cells as the answer and offer four distinct options", () => {
    for (const max of [7, 10, 18, 30]) {
      for (let i = 0; i < 300; i++) {
        const r = makeCountRound(max);
        expect(new Set(r.cells).size).toBe(r.answer);
        expect(r.answer).toBeGreaterThanOrEqual(3);
        expect(r.answer).toBeLessThanOrEqual(max);
        expect(new Set(r.options).size).toBe(4);
        expect(r.options).toContain(r.answer);
      }
    }
  });

  it("gets harder with the tier", () => {
    expect(countTier(10).maxDots).toBeGreaterThan(countTier(1).maxDots);
    expect(countTier(10).flashMs).toBeLessThan(countTier(1).flashMs);
  });
});
