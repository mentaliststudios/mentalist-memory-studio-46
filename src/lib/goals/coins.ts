import { addDays, type DayKey } from "@/lib/data/stats";

import { createLocalStore } from "./store";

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
}

export const EMPTY_WALLET: Wallet = {
  peak: 0,
  spent: 0,
  extraFreezes: 0,
  repaired: [],
  bonus: 0,
  chestDay: null,
};

const count = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;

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

export const chestReady = (w: Wallet, day: DayKey) => w.chestDay !== day;

/** Opens today's chest once; returns null when it was already opened. */
export function openChest(w: Wallet, day: DayKey): Wallet | null {
  if (!chestReady(w, day)) return null;
  return { ...w, bonus: w.bonus + chestReward(day), chestDay: day };
}
