import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { ART_NAMES, FRAME_ART, READY_ART } from "@/lib/art";

describe("premium art slots", () => {
  it("lists only names that are known slots", () => {
    for (const name of READY_ART) expect(ART_NAMES).toContain(name);
  });

  it("has a PNG in public/art for every ready slot", () => {
    for (const name of READY_ART) {
      expect(existsSync(join(process.cwd(), "public", "art", `${name}.png`))).toBe(true);
    }
  });

  it("maps frames only to frame slots", () => {
    for (const art of Object.values(FRAME_ART)) expect(art.startsWith("frame-")).toBe(true);
  });

  it("has no duplicate slot names", () => {
    expect(new Set(ART_NAMES).size).toBe(ART_NAMES.length);
  });
});
