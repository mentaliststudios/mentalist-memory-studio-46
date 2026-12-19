import { describe, expect, it } from "vitest";

import { activeDays, duoStreak, duoWeek } from "@/lib/data/duoLogic";

const rows = (pairs: [string, number][]) => pairs.map(([day, score]) => ({ day, score }));

describe("duo streak", () => {
  it("counts days both scored, ending today or yesterday", () => {
    const a = activeDays(
      rows([
        ["2026-12-16", 50],
        ["2026-12-17", 50],
        ["2026-12-18", 50],
      ]),
    );
    const b = activeDays(
      rows([
        ["2026-12-16", 10],
        ["2026-12-17", 10],
        ["2026-12-18", 10],
      ]),
    );
    expect(duoStreak(a, b, "2026-12-18")).toBe(3);
    expect(duoStreak(a, b, "2026-12-19")).toBe(3);
    expect(duoStreak(a, b, "2026-12-20")).toBe(0);
  });

  it("breaks when one friend misses a day and ignores zero scores", () => {
    const a = activeDays(
      rows([
        ["2026-12-17", 50],
        ["2026-12-18", 50],
      ]),
    );
    const b = activeDays(
      rows([
        ["2026-12-17", 0],
        ["2026-12-18", 20],
      ]),
    );
    expect(duoStreak(a, b, "2026-12-18")).toBe(1);
  });
});

describe("duo week", () => {
  it("needs the target together and a minimum from each", () => {
    const mine = rows([["2026-12-18", 500]]);
    expect(duoWeek(mine, rows([["2026-12-18", 120]]), "2026-12-18").done).toBe(true);
    expect(duoWeek(mine, rows([["2026-12-18", 50]]), "2026-12-18").done).toBe(false);
    expect(
      duoWeek(rows([["2026-12-01", 900]]), rows([["2026-12-18", 300]]), "2026-12-18").done,
    ).toBe(false);
  });
});
