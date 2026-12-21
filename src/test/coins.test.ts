import { describe, expect, it } from "vitest";

import {
  balanceOf,
  buyFreeze,
  buyRepair,
  chestReady,
  claimQuest,
  claimedToday,
  chestReward,
  coinsEarned,
  EMPTY_WALLET,
  FREEZE_PRICE,
  openChest,
  parseWallet,
  repairableDays,
  syncPeak,
} from "@/lib/goals/coins";
import { freezableDay } from "@/lib/goals/freeze";

describe("coins", () => {
  it("earns from sessions, quality, achievements and daily workouts", () => {
    const sessions = [
      { total_items: 10, correct_items: 10 }, // 5 + 5 + 5
      { total_items: 10, correct_items: 8 }, // 5 + 5
      { total_items: 10, correct_items: 3 }, // 5
      { total_items: null, correct_items: null }, // 5
    ];
    expect(coinsEarned(sessions, 2, 1)).toBe(15 + 10 + 5 + 5 + 40 + 10);
  });

  it("never lets the peak go down and never shows a negative balance", () => {
    const w = syncPeak(EMPTY_WALLET, 100);
    expect(syncPeak(w, 60)).toBe(w);
    expect(balanceOf({ ...w, spent: 500 })).toBe(0);
  });

  it("buys a freeze only with enough coins", () => {
    expect(buyFreeze({ ...EMPTY_WALLET, peak: FREEZE_PRICE - 1 })).toBeNull();
    const next = buyFreeze({ ...EMPTY_WALLET, peak: 100 });
    expect(next?.extraFreezes).toBe(1);
    expect(balanceOf(next!)).toBe(100 - FREEZE_PRICE);
  });

  it("finds a repairable gap of 1-3 days when the streak was alive before it", () => {
    const practiced = new Set(["2026-12-01", "2026-12-02", "2026-12-03"]);
    expect(repairableDays(practiced, [], "2026-12-05")).toEqual(["2026-12-04"]);
    expect(repairableDays(practiced, [], "2026-12-07")).toEqual([
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
    expect(repairableDays(practiced, [], "2026-12-08")).toEqual([]); // 4 days missed
    expect(repairableDays(new Set([...practiced, "2026-12-05"]), [], "2026-12-05")).toEqual([]);
    expect(repairableDays(new Set(), [], "2026-12-05")).toEqual([]); // no streak to save
  });

  it("charges per missed day and records the repaired days", () => {
    const days = ["2026-12-04", "2026-12-05"];
    expect(buyRepair({ ...EMPTY_WALLET, peak: 99 }, days)).toBeNull();
    const next = buyRepair({ ...EMPTY_WALLET, peak: 120 }, days);
    expect(next?.repaired).toEqual(days);
    expect(balanceOf(next!)).toBe(20);
  });

  it("parses bad stored data safely", () => {
    expect(parseWallet("x")).toEqual(EMPTY_WALLET);
    expect(
      parseWallet({ peak: -4, spent: "a", extraFreezes: 2.7, repaired: ["bad", "2026-12-01"] }),
    ).toEqual({
      peak: 0,
      spent: 0,
      extraFreezes: 2,
      repaired: ["2026-12-01"],
      bonus: 0,
      chestDay: null,
      questDay: null,
      questsClaimed: [],
      rewardsClaimed: [],
      chests: { common: 0, rare: 0, epic: 0, legendary: 0 },
      chestsOpened: 0,
      grantsTaken: [],
      bonusXp: 0,
      boostTokens: 0,
      boosts: [],
    });
  });

  it("lets a bought freeze cover yesterday when the monthly ones are used", () => {
    const practiced = new Set(["2026-12-01", "2026-12-02", "2026-12-03"]);
    const used = ["2026-12-10", "2026-12-11"];
    expect(freezableDay(practiced, used, "2026-12-05")).toBeNull();
    expect(freezableDay(practiced, used, "2026-12-05", 1)).toBe("2026-12-04");
  });

  it("opens the daily chest once, with a fixed reward between 15 and 40", () => {
    for (let d = 1; d <= 28; d++) {
      const day = `2026-12-${String(d).padStart(2, "0")}`;
      const reward = chestReward(day);
      expect(reward).toBeGreaterThanOrEqual(15);
      expect(reward).toBeLessThanOrEqual(40);
      expect(chestReward(day)).toBe(reward);
    }
    const opened = openChest(EMPTY_WALLET, "2026-12-14");
    expect(opened?.bonus).toBe(chestReward("2026-12-14"));
    expect(balanceOf(opened!)).toBe(opened!.bonus);
    expect(chestReady(opened!, "2026-12-14")).toBe(false);
    expect(openChest(opened!, "2026-12-14")).toBeNull();
    expect(chestReady(opened!, "2026-12-15")).toBe(true);
  });

  it("claims each quest reward once a day and resets on a new day", () => {
    const a = claimQuest(EMPTY_WALLET, "2026-12-14", "sessions", 10);
    expect(a?.bonus).toBe(10);
    expect(claimQuest(a!, "2026-12-14", "sessions", 10)).toBeNull();
    const b = claimQuest(a!, "2026-12-14", "games", 10);
    expect(claimedToday(b!, "2026-12-14")).toEqual(["sessions", "games"]);
    expect(claimedToday(b!, "2026-12-15")).toEqual([]);
    expect(claimQuest(b!, "2026-12-15", "sessions", 10)?.bonus).toBe(20);
  });
});

import { activateBoost, boostEndsAt, boostXp, buyBoost, extraXp } from "@/lib/goals/coins";

describe("xp boost", () => {
  const sess = (iso: string) => ({ completed_at: iso, duration_seconds: 120 });
  it("starts once, runs 30 minutes and doubles only sessions inside the window", () => {
    const t0 = Date.parse("2026-12-21T12:00:00Z");
    expect(activateBoost(EMPTY_WALLET, t0)).toBeNull();
    const w = activateBoost({ ...EMPTY_WALLET, boostTokens: 2 }, t0)!;
    expect(w.boostTokens).toBe(1);
    expect(boostEndsAt(w, t0 + 60_000)).toBe(t0 + 30 * 60_000);
    expect(boostEndsAt(w, t0 + 31 * 60_000)).toBeNull();
    expect(activateBoost(w, t0 + 1000)).toBeNull();
    const inside = sess("2026-12-21T12:10:00Z");
    const outside = sess("2026-12-21T13:00:00Z");
    expect(boostXp([inside, outside], w.boosts)).toBe(22);
    expect(extraXp({ ...w, bonusXp: 5 }, [inside])).toBe(27);
  });
  it("buys a boost with coins only when affordable", () => {
    expect(buyBoost(EMPTY_WALLET)).toBeNull();
    expect(buyBoost({ ...EMPTY_WALLET, bonus: 100 })?.boostTokens).toBe(1);
  });
});
