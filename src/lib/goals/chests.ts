import { seeded } from "@/lib/training/daily";

import { promotionRarity } from "@/lib/training/division";

import { comebackRarity, type Return } from "./comeback";

import type { Wallet } from "./coins";

export const RARITIES = ["common", "rare", "epic", "legendary"] as const;
export type Rarity = (typeof RARITIES)[number];

export type ChestCounts = Record<Rarity, number>;
export const EMPTY_CHESTS: ChestCounts = { common: 0, rare: 0, epic: 0, legendary: 0 };

export interface ChestReward {
  coins: number;
  freezes: number;
  /** Instant XP, added to the level progress. */
  xp: number;
  /** XP boosts (30 min each) added to the stored ones. */
  boosts: number;
}

/** Coin range and the freezes each rarity can hold. */
const TABLE: Record<
  Rarity,
  {
    min: number;
    max: number;
    xpMin: number;
    xpMax: number;
    freezes: (roll: number) => number;
    boosts: (roll: number) => number;
  }
> = {
  common: { min: 10, max: 25, xpMin: 10, xpMax: 30, freezes: () => 0, boosts: () => 0 },
  rare: {
    min: 25,
    max: 60,
    xpMin: 30,
    xpMax: 80,
    freezes: (r) => (r < 0.25 ? 1 : 0),
    boosts: (r) => (r < 0.25 ? 1 : 0),
  },
  epic: {
    min: 60,
    max: 120,
    xpMin: 80,
    xpMax: 160,
    freezes: () => 1,
    boosts: (r) => (r < 0.5 ? 1 : 0),
  },
  legendary: { min: 150, max: 300, xpMin: 200, xpMax: 400, freezes: () => 2, boosts: () => 1 },
};

/** What the serial-th chest of a rarity holds. Fixed by the serial, so reloading cannot reroll it. */
export function chestContents(rarity: Rarity, serial: number): ChestReward {
  const rng = seeded(`chest:${rarity}:${serial}`);
  const { min, max, xpMin, xpMax, freezes, boosts } = TABLE[rarity];
  return {
    coins: min + Math.floor(rng() * (max - min + 1)),
    xp: xpMin + Math.floor(rng() * (xpMax - xpMin + 1)),
    freezes: freezes(rng()),
    boosts: boosts(rng()),
  };
}

export const chestsOf = (w: Wallet): ChestCounts => w.chests ?? EMPTY_CHESTS;

/** Adds a chest once per grant id; null when that grant was already taken. */
export function grantChest(w: Wallet, grantId: string, rarity: Rarity): Wallet | null {
  if (w.grantsTaken.includes(grantId)) return null;
  const c = chestsOf(w);
  return {
    ...w,
    chests: { ...c, [rarity]: c[rarity] + 1 },
    grantsTaken: [...w.grantsTaken, grantId].slice(-300),
  };
}

/** Opens one stored chest; returns the new wallet and what it held, or null when there is none. */
export function openStoredChest(
  w: Wallet,
  rarity: Rarity,
): { wallet: Wallet; reward: ChestReward } | null {
  const c = chestsOf(w);
  if (c[rarity] <= 0) return null;
  const reward = chestContents(rarity, w.chestsOpened + 1);
  return {
    reward,
    wallet: {
      ...w,
      chests: { ...c, [rarity]: c[rarity] - 1 },
      chestsOpened: w.chestsOpened + 1,
      bonus: w.bonus + reward.coins,
      extraFreezes: w.extraFreezes + reward.freezes,
      bonusXp: w.bonusXp + reward.xp,
      boostTokens: w.boostTokens + reward.boosts,
    },
  };
}

export interface Grant {
  id: string;
  rarity: Rarity;
  /** i18n key suffix for the reason (chest.from.<kind>). */
  kind: "streak" | "weeks" | "achievements" | "division" | "comeback";
  /** A number to show in the reason text. */
  n: number;
}

const STREAK_GRANTS: [number, Rarity][] = [
  [7, "rare"],
  [30, "epic"],
  [100, "epic"],
  [365, "legendary"],
];

/**
 * Chests earned so far and not yet taken: streak milestones, every cleared challenge week,
 * and every 10 achievements. Each has a fixed id, so it can only be taken once.
 */
export function pendingGrants(
  stats: {
    streakBest: number;
    weeksCleared: number;
    achievements: number;
    /** Division promotions so far: the week they happened and the division reached. */
    promotions?: readonly { week: string; to: number }[];
    /** Recent returns after a break. */
    returns?: readonly Return[];
  },
  w: Wallet,
): Grant[] {
  const grants: Grant[] = [];
  for (const [days, rarity] of STREAK_GRANTS) {
    if (stats.streakBest >= days)
      grants.push({ id: `chest:streak:${days}`, rarity, kind: "streak", n: days });
  }
  for (let n = 1; n <= Math.min(stats.weeksCleared, 52); n++) {
    grants.push({ id: `chest:week:${n}`, rarity: n % 4 === 0 ? "epic" : "rare", kind: "weeks", n });
  }
  for (let k = 1; k * 10 <= stats.achievements; k++) {
    grants.push({
      id: `chest:ach:${k}`,
      rarity: k % 3 === 0 ? "epic" : "rare",
      kind: "achievements",
      n: k * 10,
    });
  }
  for (const p of (stats.promotions ?? []).slice(-60)) {
    grants.push({
      id: `chest:div:${p.week}`,
      rarity: promotionRarity(p.to),
      kind: "division",
      n: p.to,
    });
  }
  for (const r of stats.returns ?? []) {
    grants.push({
      id: `chest:comeback:${r.day}`,
      rarity: comebackRarity(r.gap),
      kind: "comeback",
      n: r.gap,
    });
  }
  return grants.filter((g) => !w.grantsTaken.includes(g.id));
}

export type GiftKind = "cheer" | "coins" | "chest";
export const GIFT_KINDS: GiftKind[] = ["cheer", "coins", "chest"];

/** What a gift costs the sender and what the friend gets (coins arrive minus a small fee). */
export const GIFTS: Record<GiftKind, { cost: number; coins: number; chest: Rarity | null }> = {
  cheer: { cost: 0, coins: 0, chest: null },
  coins: { cost: 30, coins: 25, chest: null },
  chest: { cost: 60, coins: 0, chest: "rare" },
};

export const isGiftKind = (kind: string): kind is GiftKind =>
  (GIFT_KINDS as string[]).includes(kind);

/** Opens a received gift once (by its id): coins go to the balance, a chest to the stored chests. */
export function receiveGift(w: Wallet, giftId: string, kind: GiftKind): Wallet | null {
  const id = `gift:${giftId}`;
  if (w.grantsTaken.includes(id)) return null;
  const { coins, chest } = GIFTS[kind];
  const base = chest
    ? grantChest(w, id, chest)
    : { ...w, grantsTaken: [...w.grantsTaken, id].slice(-300) };
  if (!base) return null;
  return { ...base, bonus: base.bonus + coins };
}
