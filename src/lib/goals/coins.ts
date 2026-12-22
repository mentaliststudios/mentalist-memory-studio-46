import { addDays, type DayKey } from "@/lib/data/stats";

import { sessionBonusXp, sessionXp, type XpSession } from "@/lib/training/xp";

import { createLocalStore } from "./store";

/** An XP boost doubles the XP of every session finished while it runs. */
export const BOOST_MINUTES = 30;
export const BOOST_PRICE = 80;

/** What a streak freeze costs once the free monthly ones are used. */
export const FREEZE_PRICE = 40;
/** A streak repair covers up to this many missed days, at this price per day. */
export const MAX_REPAIR_DAYS = 3;
export const REPAIR_PRICE_PER_DAY = 50;

interface SessionLike {
  total_items: number | null;
  correct_items: number | null;
}

/**
 * Coins come only from saved activity: 5 per session, +5 for 80% or better, +5 for a perfect one,
 * 20 per achievement and 10 per finished Daily workout.
 */
export function coinsEarned(
  sessions: readonly SessionLike[],
  achievementsEarned: number,
  dailyDays: number,
): number {
  let coins = achievementsEarned * 20 + dailyDays * 10;
  for (const s of sessions) {
    coins += 5;
    const total = s.total_items ?? 0;
    if (total > 0) {
      const right = s.correct_items ?? 0;
      if (right / total >= 0.8) coins += 5;
      if (right === total) coins += 5;
    }
  }
  return coins;
}

export interface Wallet {
  /** Most coins ever earned seen on this device, so old sessions leaving the history window never lower it. */
  peak: number;
  spent: number;
  /** Freezes bought with coins and not used yet. */
  extraFreezes: number;
  /** Days covered by a streak repair. */
  repaired: DayKey[];
  /** Coins from daily chests. */
  bonus: number;
  /** Last day a chest was opened. */
  chestDay: DayKey | null;
  /** Quests claimed on `questDay`. */
  questDay: DayKey | null;
  questsClaimed: string[];
  /** One-time rewards already claimed (weekly ranking placements). */
  rewardsClaimed: string[];
  /** Stored chests by rarity and how many were opened (the count picks each chest's contents). */
  chests?: Record<"common" | "rare" | "epic" | "legendary", number>;
  chestsOpened: number;
  /** Ids of chest grants already taken (streak milestones, cleared weeks, achievement steps). */
  grantsTaken: string[];
  /** XP won from chests, added on top of the XP from activity. */
  bonusXp: number;
  /** XP boosts bought or won and not started yet (each lasts BOOST_MINUTES). */
  boostTokens: number;
  /** Past and current boost windows, in milliseconds since 1970. */
  boosts: { from: number; to: number }[];
}

export const EMPTY_WALLET: Wallet = {
  peak: 0,
  spent: 0,
  extraFreezes: 0,
  repaired: [],
  bonus: 0,
  chestDay: null,
  questDay: null,
  questsClaimed: [],
  rewardsClaimed: [],
  chestsOpened: 0,
  grantsTaken: [],
  bonusXp: 0,
  boostTokens: 0,
  boosts: [],
};

const count = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;

function parseChests(raw: unknown): Wallet["chests"] {
  const r = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  return {
    common: count(r.common),
    rare: count(r.rare),
    epic: count(r.epic),
    legendary: count(r.legendary),
  };
}

function parseBoosts(raw: unknown): Wallet["boosts"] {
  if (!Array.isArray(raw)) return [];
  const out: Wallet["boosts"] = [];
  for (const b of raw) {
    const r = typeof b === "object" && b !== null ? (b as Record<string, unknown>) : {};
    const from = count(r.from);
    const to = count(r.to);
    if (from > 0 && to > from && to - from <= BOOST_MINUTES * 60_000) out.push({ from, to });
  }
  return out.slice(-30);
}

export function parseWallet(raw: unknown): Wallet {
  if (typeof raw !== "object" || raw === null) return EMPTY_WALLET;
  const r = raw as Record<string, unknown>;
  return {
    peak: count(r.peak),
    spent: count(r.spent),
    extraFreezes: count(r.extraFreezes),
    repaired: Array.isArray(r.repaired)
      ? r.repaired.filter(
          (x): x is string => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x),
        )
      : [],
    bonus: count(r.bonus),
    chestDay:
      typeof r.chestDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.chestDay) ? r.chestDay : null,
    questDay:
      typeof r.questDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.questDay) ? r.questDay : null,
    questsClaimed: Array.isArray(r.questsClaimed)
      ? r.questsClaimed.filter((x): x is string => typeof x === "string").slice(0, 10)
      : [],
    rewardsClaimed: Array.isArray(r.rewardsClaimed)
      ? r.rewardsClaimed.filter((x): x is string => typeof x === "string").slice(-60)
      : [],
    chests: parseChests(r.chests),
    chestsOpened: count(r.chestsOpened),
    bonusXp: count(r.bonusXp),
    boostTokens: count(r.boostTokens),
    boosts: parseBoosts(r.boosts),
    grantsTaken: Array.isArray(r.grantsTaken)
      ? r.grantsTaken.filter((x): x is string => typeof x === "string").slice(-300)
      : [],
  };
}

export const walletStore = createLocalStore<Wallet>("mentalist-wallet", EMPTY_WALLET, parseWallet);

export const balanceOf = (w: Wallet) => Math.max(0, w.peak + w.bonus - w.spent);

/** Raises the stored peak when new earnings are higher; returns the same wallet when nothing changes. */
export function syncPeak(w: Wallet, earned: number): Wallet {
  return earned > w.peak ? { ...w, peak: earned } : w;
}

export function buyFreeze(w: Wallet): Wallet | null {
  if (balanceOf(w) < FREEZE_PRICE) return null;
  return { ...w, spent: w.spent + FREEZE_PRICE, extraFreezes: w.extraFreezes + 1 };
}

/** Uses one bought freeze (when the free monthly ones are gone). */
export function useExtraFreeze(w: Wallet): Wallet {
  return { ...w, extraFreezes: Math.max(0, w.extraFreezes - 1) };
}

/**
 * The missed days a repair could cover: the run of uncovered days ending yesterday, at most
 * MAX_REPAIR_DAYS long, and only when the streak was alive the day before the gap. Oldest first.
 */
export function repairableDays(
  practiced: ReadonlySet<DayKey>,
  covered: readonly DayKey[],
  today: DayKey,
): DayKey[] {
  if (practiced.has(today)) return [];
  const isCovered = (d: DayKey) => practiced.has(d) || covered.includes(d);
  const gap: DayKey[] = [];
  let cursor = addDays(today, -1);
  while (!isCovered(cursor) && gap.length <= MAX_REPAIR_DAYS) {
    gap.push(cursor);
    cursor = addDays(cursor, -1);
  }
  if (gap.length === 0 || gap.length > MAX_REPAIR_DAYS || !isCovered(cursor)) return [];
  return gap.reverse();
}

export const repairPrice = (days: readonly DayKey[]) => days.length * REPAIR_PRICE_PER_DAY;

export function buyRepair(w: Wallet, days: readonly DayKey[]): Wallet | null {
  const price = repairPrice(days);
  if (days.length === 0 || balanceOf(w) < price) return null;
  return { ...w, spent: w.spent + price, repaired: [...new Set([...w.repaired, ...days])] };
}

/** The daily chest holds 15 to 40 coins, fixed by the date so reloading cannot reroll it. */
export function chestReward(day: DayKey): number {
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return 15 + (h % 26);
}

/** XP the daily chest adds on top of its coins. */
export const DAILY_CHEST_XP = 15;

export const chestReady = (w: Wallet, day: DayKey) => w.chestDay !== day;

/** Opens today's chest once; returns null when it was already opened. */
export function openChest(w: Wallet, day: DayKey): Wallet | null {
  if (!chestReady(w, day)) return null;
  return {
    ...w,
    bonus: w.bonus + chestReward(day),
    bonusXp: w.bonusXp + DAILY_CHEST_XP,
    chestDay: day,
  };
}

/** Quests already claimed today (the list resets on a new day). */
export const claimedToday = (w: Wallet, day: DayKey): string[] =>
  w.questDay === day ? w.questsClaimed : [];

/** Claims one quest reward once per day; returns null when it was already claimed. */
export function claimQuest(w: Wallet, day: DayKey, questId: string, reward: number): Wallet | null {
  const claimed = claimedToday(w, day);
  if (claimed.includes(questId)) return null;
  return { ...w, bonus: w.bonus + reward, questDay: day, questsClaimed: [...claimed, questId] };
}

/** Claims a one-time reward by id (for example one ranking week); null when already claimed. */
export function claimReward(w: Wallet, id: string, coins: number): Wallet | null {
  if (coins <= 0 || w.rewardsClaimed.includes(id)) return null;
  return { ...w, bonus: w.bonus + coins, rewardsClaimed: [...w.rewardsClaimed, id].slice(-60) };
}

/** Spends coins from the balance; null when there are not enough. */
export function spendCoins(w: Wallet, amount: number): Wallet | null {
  if (amount < 0 || balanceOf(w) < amount) return null;
  return { ...w, spent: w.spent + amount };
}

/** Starts a stored boost now; null when there is none or one is already running. */
export function activateBoost(w: Wallet, now: number): Wallet | null {
  if (w.boostTokens <= 0 || boostEndsAt(w, now) !== null) return null;
  return {
    ...w,
    boostTokens: w.boostTokens - 1,
    boosts: [...w.boosts, { from: now, to: now + BOOST_MINUTES * 60_000 }].slice(-30),
  };
}

export function buyBoost(w: Wallet): Wallet | null {
  const paid = spendCoins(w, BOOST_PRICE);
  return paid ? { ...paid, boostTokens: paid.boostTokens + 1 } : null;
}

/** When the running boost ends, or null when none is running. */
export function boostEndsAt(w: Wallet, now: number): number | null {
  const live = w.boosts.find((b) => b.from <= now && now < b.to);
  return live ? live.to : null;
}

/** Extra XP from boosts: one more copy of each session's XP finished inside a boost window. */
export function boostXp(
  sessions: readonly (XpSession & { completed_at: string })[],
  boosts: Wallet["boosts"],
): number {
  if (boosts.length === 0) return 0;
  let xp = 0;
  for (const s of sessions) {
    const at = Date.parse(s.completed_at);
    if (boosts.some((b) => at >= b.from && at <= b.to)) xp += sessionXp(s);
  }
  return xp;
}

/** All XP on top of the base activity XP: chest XP, boost XP and session bonuses (accuracy, level). */
export const extraXp = (w: Wallet, sessions: readonly (XpSession & { completed_at: string })[]) =>
  w.bonusXp + boostXp(sessions, w.boosts) + sessions.reduce((n, s) => n + sessionBonusXp(s), 0);
