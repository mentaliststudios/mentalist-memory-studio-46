import { describe, expect, it } from "vitest";

import { VERBAL_QUESTIONS } from "@/config/reasoning";
import { bandFor, buildChoiceParts, choiceIndex, summarize, weightedIndex } from "@/lib/iq/build";
import { addResult, parseResults } from "@/lib/iq/history";
import { checkDigits, expectedDigits, makeDigitItems } from "@/lib/iq/memory";
import { makeMatrixItem } from "@/lib/iq/matrix";
import { keyOf, makeRotationItem, sameWhenTurned } from "@/lib/iq/rotation";
import { makeSeriesItem } from "@/lib/iq/series";
import { makeSpeedTrial, speedIndex } from "@/lib/iq/speed";
import type { Rng } from "@/lib/iq/types";

function seeded(seed: number): Rng {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("matrix items", () => {
  it("have distinct options and exactly one answer that every consistent rule predicts", () => {
    for (let seed = 1; seed <= 150; seed++) {
      const rng = seeded(seed);
      for (let level = 1; level <= 6; level++) {
        const item = makeMatrixItem(level, rng);
        if (item.stem.kind !== "matrix") throw new Error("wrong stem");
        const cells = item.stem.cells;
        const keys = item.options.map((o) => (o.kind === "glyph" ? JSON.stringify(o.glyph) : ""));
        expect(new Set(keys).size).toBe(item.options.length);
        for (const attr of ["shape", "fill", "size"] as const) {
          const predictions = new Set<number>();
          for (let a = 0; a < 3; a++)
            for (let b = 0; b < 3; b++)
              for (let k = 0; k < 3; k++) {
                const fits = cells
                  .slice(0, 8)
                  .every((c, i) => (a * Math.floor(i / 3) + b * (i % 3) + k) % 3 === c![attr]);
                if (fits) predictions.add((2 * a + 2 * b + k) % 3);
              }
          expect(predictions.size).toBe(1);
          const right = item.options[item.answer];
          expect(right.kind === "glyph" && right.glyph[attr]).toBe([...predictions][0]);
        }
      }
    }
  });
});

describe("series and rotation items", () => {
  it("series have distinct options", () => {
    for (let seed = 1; seed <= 100; seed++)
      for (let level = 1; level <= 6; level++) {
        const item = makeSeriesItem(level, seeded(seed));
        const texts = item.options.map((o) => (o.kind === "text" ? o.text : ""));
        expect(new Set(texts).size).toBe(texts.length);
        expect(item.options.length).toBeGreaterThanOrEqual(3);
      }
  });

  it("rotation items have exactly one turned copy of the shape, and it is the answer", () => {
    for (let seed = 1; seed <= 60; seed++)
      for (let level = 1; level <= 6; level++) {
        const item = makeRotationItem(level, seeded(seed));
        if (item.stem.kind !== "shape") throw new Error("wrong stem");
        const base = item.stem.grid;
        const grids = item.options.map((o) => (o.kind === "shape" ? o.grid : base));
        expect(grids.filter((g) => sameWhenTurned(base, g))).toHaveLength(1);
        expect(sameWhenTurned(base, grids[item.answer])).toBe(true);
        expect(new Set(grids.map(keyOf)).size).toBe(grids.length);
      }
  });
});

describe("memory and speed", () => {
  it("digit answers follow the instruction and ignore separators", () => {
    const items = makeDigitItems(seeded(1));
    expect(items).toHaveLength(6);
    for (const item of items) {
      expect(checkDigits(item, expectedDigits(item).join(" "))).toBe(true);
      expect(checkDigits(item, "abc")).toBe(false);
      expect(checkDigits(item, expectedDigits(item).join("") + "1")).toBe(false);
    }
  });

  it("speed trials are consistent and wrong answers cost points", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const trial = makeSpeedTrial(seeded(seed));
      expect(trial.row.includes(trial.target)).toBe(trial.present);
    }
    expect(speedIndex(30, 0)).toBe(100);
    expect(speedIndex(5, 10)).toBe(0);
  });
});

describe("assessment", () => {
  it("builds 10 verbal, 12 fluid and 6 spatial items", () => {
    const parts = buildChoiceParts(seeded(9));
    expect(parts.verbal).toHaveLength(10);
    expect(parts.fluid).toHaveLength(12);
    expect(parts.spatial).toHaveLength(6);
    for (const q of VERBAL_QUESTIONS) expect(q.answer).toBeLessThan(q.options.length);
  });

  it("corrects for guessing: perfect is 100, skipped is 0", () => {
    const { fluid } = buildChoiceParts(seeded(3));
    expect(
      choiceIndex(
        fluid,
        fluid.map((i) => i.answer),
      ),
    ).toBe(100);
    expect(
      choiceIndex(
        fluid,
        fluid.map(() => null),
      ),
    ).toBe(0);
    expect(
      weightedIndex([
        { weight: 1, correct: true },
        { weight: 3, correct: false },
      ]),
    ).toBe(25);
  });

  it("summarizes the five areas", () => {
    const s = summarize({ verbal: 80, fluid: 60, spatial: 40, memory: 100, speed: 20 });
    expect(s).toMatchObject({ overall: 60, strongest: "memory", weakest: "speed", band: "sharp" });
    expect(bandFor(29)).toBe("warmup");
    expect(bandFor(30)).toBe("solid");
    expect(bandFor(80)).toBe("exceptional");
  });

  it("keeps only the last 10 valid saved results", () => {
    expect(parseResults("{oops")).toEqual([]);
    const good = {
      at: 1,
      overall: 50,
      domains: { verbal: 1, fluid: 2, spatial: 3, memory: 4, speed: 5 },
    };
    expect(parseResults(JSON.stringify([good, { ...good, overall: 500 }, { at: 3 }]))).toHaveLength(
      1,
    );
    let list = [good];
    for (let i = 0; i < 15; i++) list = addResult(list, { ...good, at: i });
    expect(list).toHaveLength(10);
  });
});
