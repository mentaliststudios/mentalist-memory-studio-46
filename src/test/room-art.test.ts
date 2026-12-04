import { describe, expect, it } from "vitest";

import { ROOM_IDS, roomShapes } from "@/components/art/roomGeometry";
import { palaceEnvironments } from "@/config/palace";

describe("room art", () => {
  it("has art for every palace environment", () => {
    for (const env of palaceEnvironments) expect(ROOM_IDS).toContain(env.id);
  });

  it("draws valid polygons inside the viewBox", () => {
    for (const id of ROOM_IDS) {
      const shapes = roomShapes(id);
      expect(shapes.length).toBeGreaterThan(6);
      for (const { points } of shapes) {
        for (const pair of points.split(" ")) {
          const [x, y] = pair.split(",").map(Number);
          expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(240);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(190);
        }
      }
    }
  });
});
