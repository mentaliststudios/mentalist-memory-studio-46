import type { CompletedSession } from "@/lib/data/activity";
import { addDays, dayKey, type DayKey } from "@/lib/data/stats";
import { seeded } from "./daily";
import { sessionPoints } from "./league";
import { weekStart } from "./weekly";

/**
 * Leagues: a ladder of 8. Each week you are in a group of 16 (you and 15 labeled Rivals) and
 * the weekly XP decides. The top 3 move up, the bottom 3 move down. Your division is replayed from your saved
 * sessions, so it is the same on every device and cannot be edited by hand.
 */
export const DIVISIONS = [
  "bronze",
  "silver",
  "gold",
  "platinum",
  "sapphire",
  "ruby",
  "emerald",
  "diamond",
] as const;
export type DivisionId = (typeof DIVISIONS)[number];

export const POOL_SIZE = 16;
export const PROMOTE_TOP = 3;
export const DEMOTE_COUNT = 3;
export const DEMOTE_FROM = POOL_SIZE - DEMOTE_COUNT + 1; // ranks 14-16

export const DIVISION_COLORS = [
  "#cd7f32",
  "#cbd5e1",
  "#facc15",
  "#67e8f9",
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#e879f9",
] as const;

const NAMES = [
  "Cipher",
  "Atlas",
  "Vega",
  "Echo",
  "Mnemo",
  "Orion",
  "Lumen",
  "Sage",
  "Nova",
  "Iris",
  "Kairo",
  "Zenith",
  "Pixel",
  "Rune",
  "Sol",
  "Aria",
  "Delta",
  "Onyx",
  "Quill",
  "Tempo",
  "Ember",
  "Flux",
  "Haze",
  "Jade",
  "Koda",
] as const;

export interface PoolRow {
  name: string;
  points: number;
  you: boolean;
}

/** Weekly XP of the best rival in a division: 50 in Bronze, 35% more with each step up. */
export const leaderXp = (division: number) => Math.round(50 * 1.35 ** division);

/** The 15 rivals of one league in one week, with fixed points (the same on every reload). */
export function rivalsFor(week: DayKey, division: number): { name: string; points: number }[] {
  const order = [...NAMES];
  const pick = seeded(`div-names:${week}:${division}`);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(pick() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order.slice(0, POOL_SIZE - 1).map((name, i) => {
    const rng = seeded(`div-pts:${week}:${division}:${i}`);
    const points =
      rng() < 0.12
        ? Math.floor(rng() * 15)
        : Math.round(leaderXp(division) * (0.1 + 0.9 * rng() ** 0.6));
    return { name, points };
  });
}

/** Rank of a score in the group: 1 is best, ties go to you. */
export function rankIn(points: number, week: DayKey, division: number): number {
  return 1 + rivalsFor(week, division).filter((r) => r.points > points).length;
}

/** The whole group, best first. */
export function poolFor(
  points: number,
  week: DayKey,
  division: number,
  youLabel: string,
): PoolRow[] {
  const rows: PoolRow[] = [
    ...rivalsFor(week, division).map((r) => ({ ...r, you: false })),
    { name: youLabel, points, you: true },
  ];
  return rows.sort((a, b) => b.points - a.points || Number(b.you) - Number(a.you));
}

export type Outcome = "up" | "down" | "stay" | "rest";

/** What one finished week does to a division; a week without points changes nothing. */
export function settle(
  division: number,
  points: number,
  rank: number,
): { to: number; outcome: Outcome } {
  if (points <= 0) return { to: division, outcome: "rest" };
  if (rank <= PROMOTE_TOP && division < DIVISIONS.length - 1)
    return { to: division + 1, outcome: "up" };
  if (rank >= DEMOTE_FROM && division > 0) return { to: division - 1, outcome: "down" };
  return { to: division, outcome: "stay" };
}

export interface WeekResult {
  week: DayKey;
  from: number;
  to: number;
  rank: number;
  points: number;
  outcome: Outcome;
}

export interface DivisionState {
  /** Division you are in this week. */
  current: number;
  /** Points scored so far this week. */
  points: number;
  /** Start (Monday) of the current week. */
  week: DayKey;
  history: WeekResult[];
  /** Highest division reached. */
  best: number;
}

const MAX_WEEKS = 260;

/** Replays every finished week since the first session to find the current division. */
export function divisionState(
  sessions: readonly CompletedSession[],
  timeZone: string,
  today: DayKey,
): DivisionState {
  const thisWeek = weekStart(today);
  const perWeek = new Map<DayKey, number>();
  for (const s of sessions) {
    const w = weekStart(dayKey(s.completed_at, timeZone));
    perWeek.set(w, (perWeek.get(w) ?? 0) + sessionPoints(s));
  }
  const weeks = [...perWeek.keys()].filter((w) => w < thisWeek).sort();
  const history: WeekResult[] = [];
  let division = 0;
  let best = 0;
  if (weeks.length > 0) {
    let w = weeks[0]!;
    for (let i = 0; i < MAX_WEEKS && w < thisWeek; i++, w = addDays(w, 7)) {
      const points = perWeek.get(w) ?? 0;
      const rank = rankIn(points, w, division);
      const { to, outcome } = settle(division, points, rank);
      if (points > 0) history.push({ week: w, from: division, to, rank, points, outcome });
      division = to;
      best = Math.max(best, division);
    }
  }
  return { current: division, points: perWeek.get(thisWeek) ?? 0, week: thisWeek, history, best };
}

/** Chest rarity for being promoted into a division. */
export function promotionRarity(to: number): "rare" | "epic" | "legendary" {
  if (to >= DIVISIONS.length - 1) return "legendary";
  return to >= 3 ? "epic" : "rare";
}

export const promotions = (state: DivisionState) =>
  state.history.filter((h) => h.outcome === "up").map((h) => ({ week: h.week, to: h.to }));
