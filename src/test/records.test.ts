import { describe, expect, it } from "vitest";

import { RECORD_KINDS } from "@/lib/data/records";

describe("records", () => {
  it("lists each record once, with a known unit", () => {
    const ids = RECORD_KINDS.map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("fastest_perfect");
    for (const k of RECORD_KINDS) expect(["n", "min", "s", "d", "pts"]).toContain(k.unit);
  });
});
