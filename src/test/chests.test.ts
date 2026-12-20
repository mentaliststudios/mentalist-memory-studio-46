import { describe, expect, it } from "vitest";

import { EMPTY_WALLET } from "@/lib/goals/coins";
import { chestContents, grantChest, openStoredChest, pendingGrants } from "@/lib/goals/chests";

describe("chests", () => {
  it("hold fixed contents inside each rarity range", () => {
    for (let n = 1; n <= 200; n++) {
      const c = chestContents("rare", n);
      expect(c).toEqual(chestContents("rare", n));
      expect(c.coins).toBeGreaterThanOrEqual(25);
      expect(c.coins).toBeLessThanOrEqual(60);
      expect(chestContents("legendary", n).freezes).toBe(2);
      expect(chestContents("common", n).freezes).toBe(0);
    }
  });

  it("can be granted once and opened once", () => {
    const w = grantChest(EMPTY_WALLET, "chest:streak:7", "epic");
    expect(w?.chests?.epic).toBe(1);
    expect(grantChest(w!, "chest:streak:7", "epic")).toBeNull();
    expect(chestContents("epic", 1).xp).toBeGreaterThanOrEqual(80);
    expect(chestContents("legendary", 1).xp).toBeGreaterThan(chestContents("common", 1).xp);
    const opened = openStoredChest(w!, "epic");
    expect(opened?.wallet.chests?.epic).toBe(0);
    expect(opened?.wallet.bonus).toBe(opened?.reward.coins);
    expect(opened?.wallet.extraFreezes).toBe(1);
    expect(opened?.wallet.bonusXp).toBe(opened?.reward.xp);
    expect(openStoredChest(opened!.wallet, "epic")).toBeNull();
  });

  it("lists grants from milestones and drops the ones taken", () => {
    const stats = { streakBest: 31, weeksCleared: 2, achievements: 12 };
    const all = pendingGrants(stats, EMPTY_WALLET);
    expect(all.map((g) => g.id)).toEqual([
      "chest:streak:7",
      "chest:streak:30",
      "chest:week:1",
      "chest:week:2",
      "chest:ach:1",
    ]);
    const w = grantChest(EMPTY_WALLET, "chest:week:1", "rare")!;
    expect(pendingGrants(stats, w).some((g) => g.id === "chest:week:1")).toBe(false);
  });
});
