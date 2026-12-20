import { describe, expect, it } from "vitest";

import { EMPTY_WALLET, spendCoins } from "@/lib/goals/coins";
import { GIFTS, receiveGift } from "@/lib/goals/chests";

describe("gifts", () => {
  it("costs coins to send and refuses when short", () => {
    expect(spendCoins({ ...EMPTY_WALLET, peak: 29 }, GIFTS.coins.cost)).toBeNull();
    expect(spendCoins({ ...EMPTY_WALLET, peak: 30 }, GIFTS.coins.cost)?.spent).toBe(30);
    expect(spendCoins(EMPTY_WALLET, GIFTS.cheer.cost)?.spent).toBe(0);
  });

  it("gives coins or a rare chest once per gift id", () => {
    const coins = receiveGift(EMPTY_WALLET, "g1", "coins");
    expect(coins?.bonus).toBe(25);
    expect(receiveGift(coins!, "g1", "coins")).toBeNull();
    const chest = receiveGift(EMPTY_WALLET, "g2", "chest");
    expect(chest?.chests?.rare).toBe(1);
    expect(receiveGift(EMPTY_WALLET, "g3", "cheer")?.bonus).toBe(0);
  });
});
