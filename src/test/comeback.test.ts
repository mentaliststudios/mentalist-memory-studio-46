import { describe, expect, it } from "vitest";

import { pendingGrants } from "@/lib/goals/chests";
import { EMPTY_WALLET } from "@/lib/goals/coins";
import { comebackRarity, comebackState } from "@/lib/goals/comeback";

const days = (...d: string[]) => new Map(d.map((k) => [k, 1]));

describe("comeback", () => {
  it("waits with a welcome after 3 or more days away, never before", () => {
    expect(comebackState(days("2026-12-10"), "2026-12-12").waiting).toBeNull();
    expect(comebackState(days("2026-12-10"), "2026-12-13").waiting).toBe(3);
    expect(comebackState(days("2026-12-10", "2026-12-13"), "2026-12-13").waiting).toBeNull();
    expect(comebackState(new Map(), "2026-12-13").waiting).toBeNull();
  });
  it("finds recent returns and sizes the chest by the break", () => {
    const s = comebackState(
      days("2026-11-01", "2026-12-10", "2026-12-20", "2026-12-21"),
      "2026-12-21",
    );
    expect(s.returns).toEqual([{ day: "2026-12-20", gap: 10 }]);
    expect(comebackRarity(3)).toBe("common");
    expect(comebackRarity(10)).toBe("rare");
    expect(comebackRarity(40)).toBe("epic");
  });
  it("grants the chest once per return", () => {
    const stats = {
      streakBest: 0,
      weeksCleared: 0,
      achievements: 0,
      returns: [{ day: "2026-12-20", gap: 10 }],
    };
    const grants = pendingGrants(stats, EMPTY_WALLET);
    expect(grants.map((g) => g.id)).toContain("chest:comeback:2026-12-20");
    const taken = { ...EMPTY_WALLET, grantsTaken: ["chest:comeback:2026-12-20"] };
    expect(pendingGrants(stats, taken)).toHaveLength(0);
  });
});
