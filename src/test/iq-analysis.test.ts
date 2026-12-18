import { describe, expect, it } from "vitest";

import { analyze, tierOf } from "@/lib/iq/analysis";

const s = (pairs: [string, number][]) =>
  pairs.map(([domain, index]) => ({ domain, index })) as Parameters<typeof analyze>[0];

describe("iq analysis", () => {
  it("sorts scores into tiers", () => {
    expect([0, 39, 40, 69, 70, 100].map(tierOf)).toEqual([
      "low",
      "low",
      "mid",
      "mid",
      "high",
      "high",
    ]);
  });

  it("groups parts into broad abilities and finds the shape", () => {
    const a = analyze(
      s([
        ["fluid", 80],
        ["quant", 60],
        ["verbal", 50],
        ["memory", 40],
        ["recall", 20],
        ["speed", 55],
      ]),
    );
    expect(a?.composites.find((c) => c.composite === "reasoning")?.index).toBe(70);
    expect(a?.composites.find((c) => c.composite === "memory")?.index).toBe(30);
    expect(a?.strongest).toBe("reasoning");
    expect(a?.weakest).toBe("memory");
    expect(a?.focus).toEqual(["recall", "memory"]);
  });

  it("calls close scores balanced and works with the quick parts only", () => {
    const a = analyze(
      s([
        ["verbal", 60],
        ["fluid", 58],
        ["spatial", 62],
        ["memory", 55],
        ["speed", 60],
      ]),
    );
    expect(a?.shape).toBe("balanced");
    expect(analyze([])).toBeNull();
  });
});
