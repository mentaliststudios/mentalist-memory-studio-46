import { describe, expect, it } from "vitest";

import {
  JOB_POOL,
  NAME_LEVELS,
  PATTERN_LEVELS,
  makeOptions,
  makePath,
  pickPeople,
  scorePath,
} from "@/lib/training/exercises";

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

describe("pattern path", () => {
  it("never lights the same tile twice in a row and stays inside the grid", () => {
    for (let s = 1; s <= 50; s++) {
      const path = makePath(3, 9, seeded(s));
      expect(path).toHaveLength(9);
      path.forEach((cell, i) => {
        expect(cell).toBeGreaterThanOrEqual(0);
        expect(cell).toBeLessThan(9);
        if (i > 0) expect(cell).not.toBe(path[i - 1]);
      });
    }
  });

  it("scores right tile in the right position", () => {
    expect(scorePath([1, 2, 3], [1, 2, 3])).toEqual({ correct: 3, total: 3, exact: true });
    expect(scorePath([1, 3, 2], [1, 2, 3])).toEqual({ correct: 1, total: 3, exact: false });
    expect(scorePath([], [4, 5])).toEqual({ correct: 0, total: 2, exact: false });
  });

  it("gets harder with every level", () => {
    const levels = Object.values(PATTERN_LEVELS);
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i]!.stepMs).toBeLessThan(levels[i - 1]!.stepMs);
      expect(Math.max(...levels[i]!.lengths)).toBeGreaterThanOrEqual(
        Math.max(...levels[i - 1]!.lengths),
      );
    }
  });
});

describe("names and jobs", () => {
  it("gives every person a different name and a different job", () => {
    for (const { people } of Object.values(NAME_LEVELS)) {
      const group = pickPeople(people, seeded(7));
      expect(group).toHaveLength(people);
      expect(new Set(group.map((p) => p.name)).size).toBe(people);
      expect(new Set(group.map((p) => p.job)).size).toBe(people);
    }
  });

  it("offers four different options that include the answer", () => {
    for (let s = 1; s <= 30; s++) {
      const options = makeOptions("baker", JOB_POOL, seeded(s));
      expect(options).toHaveLength(4);
      expect(new Set(options).size).toBe(4);
      expect(options).toContain("baker");
    }
  });

  it("never asks for more people than the pool can supply", () => {
    for (const { people } of Object.values(NAME_LEVELS)) {
      expect(people).toBeLessThanOrEqual(JOB_POOL.length);
    }
  });
});
