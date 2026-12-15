import type { CompletedSession } from "@/lib/data/activity";
import { dayKey, type DayKey } from "@/lib/data/stats";
import { weekStart } from "./weekly";

/**
 * Solo weekly league: your own points for the week decide the league. Nobody is compared and
 * nobody drops down: a new week simply starts again at Bronze.
 */
export const LEAGUES = ["bronze", "silver", "gold", "platinum", "diamond"] as const;
export type LeagueId = (typeof LEAGUES)[number];

/** Weekly points needed to enter each league. */
export const LEAGUE_FROM = [0, 100, 250, 450, 700] as const;

/** Points for one session: 20 plus one per minute, the same rule as the XP behind levels. */
export const sessionPoints = (s: Pick<CompletedSession, "duration_seconds">) =>
  20 + Math.floor(Math.max(0, s.duration_seconds) / 60);

export function weekPoints(
  sessions: readonly CompletedSession[],
  timeZone: string,
  start: DayKey,
): number {
  let total = 0;
  for (const s of sessions) {
    if (weekStart(dayKey(s.completed_at, timeZone)) === start) total += sessionPoints(s);
  }
  return total;
}

export interface LeagueStatus {
  index: number;
  id: LeagueId;
  points: number;
  /** Points still needed for the next league; null in the top one. */
  toNext: number | null;
  /** 0-1 progress inside the current league (1 in the top one). */
  ratio: number;
}

export function leagueFor(points: number): LeagueStatus {
  let index = 0;
  for (let i = 0; i < LEAGUE_FROM.length; i++) if (points >= LEAGUE_FROM[i]) index = i;
  const from = LEAGUE_FROM[index];
  const nextFrom = LEAGUE_FROM[index + 1];
  return {
    index,
    id: LEAGUES[index],
    points,
    toNext: nextFrom === undefined ? null : nextFrom - points,
    ratio: nextFrom === undefined ? 1 : (points - from) / (nextFrom - from),
  };
}

/** The highest league index reached in any single week of the given sessions (0 with none). */
export function bestLeagueIndex(sessions: readonly CompletedSession[], timeZone: string): number {
  const perWeek = new Map<DayKey, number>();
  for (const s of sessions) {
    const week = weekStart(dayKey(s.completed_at, timeZone));
    perWeek.set(week, (perWeek.get(week) ?? 0) + sessionPoints(s));
  }
  let best = 0;
  for (const points of perWeek.values()) best = Math.max(best, leagueFor(points).index);
  return best;
}
