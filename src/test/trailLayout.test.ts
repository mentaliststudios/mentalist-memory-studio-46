import { describe, expect, it } from "vitest";

import { TRAIL_WIDTH, trailLayout } from "@/lib/palace/trailLayout";

describe("trailLayout", () => {
  it("has one point per stop and one road between neighbours", () => {
    for (const n of [0, 1, 2, 7, 30]) {
      const layout = trailLayout(n);
      expect(layout.points).toHaveLength(n);
      expect(layout.legs).toHaveLength(Math.max(0, n - 1));
    }
  });
  it("keeps every stop inside the map, with room for the stop itself", () => {
    const layout = trailLayout(40);
    for (const p of layout.points) {
      expect(p.x).toBeGreaterThanOrEqual(24);
      expect(p.x).toBeLessThanOrEqual(TRAIL_WIDTH - 24);
      expect(p.y).toBeGreaterThanOrEqual(24);
      expect(p.y).toBeLessThanOrEqual(layout.height - 24);
    }
  });
  it("never runs straight: neighbours alternate sides", () => {
    const { points } = trailLayout(8);
    for (let i = 1; i < points.length - 1; i++) {
      const before = Math.sign(points[i].x - points[i - 1].x);
      const after = Math.sign(points[i + 1].x - points[i].x);
      expect(before).not.toBe(after);
    }
  });
  it("goes down the map in order", () => {
    const { points } = trailLayout(12);
    for (let i = 1; i < points.length; i++) expect(points[i].y).toBeGreaterThan(points[i - 1].y);
  });
  it("is deterministic and keeps a lone stop in the middle", () => {
    expect(trailLayout(9)).toEqual(trailLayout(9));
    expect(trailLayout(1).points[0].x).toBe(TRAIL_WIDTH / 2);
  });
});
