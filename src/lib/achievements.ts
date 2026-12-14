import {
  CalendarCheck,
  Castle,
  Clock,
  Crown,
  Flame,
  Gem,
  Medal,
  Mountain,
  Route,
  Repeat,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Accent } from "@/lib/accents";
import type { ActivitySnapshot } from "@/lib/data/activity";
import type { PracticeSummary } from "@/lib/data/summary";

export type Metric =
  | "sessions"
  | "streak"
  | "techniques"
  | "palaces"
  | "days"
  | "minutes"
  | "reviews"
  | "perfect"
  | "daily"
  | "tier"
  | "trails"
  | "weeks";

export interface AchievementDef {
  id: string;
  metric: Metric;
  target: number;
  icon: LucideIcon;
  accent: Accent;
}

/** Every achievement is earned from real saved activity; nothing is granted for free. */
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-session", metric: "sessions", target: 1, icon: Star, accent: "brand" },
  { id: "sessions-10", metric: "sessions", target: 10, icon: Target, accent: "brand" },
  { id: "sessions-50", metric: "sessions", target: 50, icon: Zap, accent: "sun" },
  { id: "sessions-100", metric: "sessions", target: 100, icon: Trophy, accent: "sun" },
  { id: "first-palace", metric: "palaces", target: 1, icon: Castle, accent: "mint" },
  { id: "palaces-3", metric: "palaces", target: 3, icon: Castle, accent: "mint" },
  { id: "streak-3", metric: "streak", target: 3, icon: Flame, accent: "sun" },
  { id: "streak-7", metric: "streak", target: 7, icon: Flame, accent: "sun" },
  { id: "streak-14", metric: "streak", target: 14, icon: Flame, accent: "blush" },
  { id: "streak-30", metric: "streak", target: 30, icon: Crown, accent: "blush" },
  { id: "technique-explorer", metric: "techniques", target: 3, icon: Medal, accent: "blush" },
  { id: "technique-master", metric: "techniques", target: 8, icon: Gem, accent: "blush" },
  { id: "days-10", metric: "days", target: 10, icon: Star, accent: "mint" },
  { id: "minutes-60", metric: "minutes", target: 60, icon: Clock, accent: "mint" },
  { id: "reviews-25", metric: "reviews", target: 25, icon: Repeat, accent: "brand" },
  { id: "reviews-100", metric: "reviews", target: 100, icon: Repeat, accent: "sun" },
  { id: "perfect-1", metric: "perfect", target: 1, icon: Gem, accent: "brand" },
  { id: "perfect-10", metric: "perfect", target: 10, icon: Crown, accent: "sun" },
  { id: "daily-1", metric: "daily", target: 1, icon: CalendarCheck, accent: "mint" },
  { id: "daily-7", metric: "daily", target: 7, icon: CalendarCheck, accent: "sun" },
  { id: "daily-30", metric: "daily", target: 30, icon: CalendarCheck, accent: "blush" },
  { id: "tier-5", metric: "tier", target: 5, icon: Mountain, accent: "brand" },
  { id: "tier-10", metric: "tier", target: 10, icon: Mountain, accent: "sun" },
  { id: "trail-1", metric: "trails", target: 1, icon: Route, accent: "mint" },
  { id: "trail-3", metric: "trails", target: 3, icon: Route, accent: "sun" },
  { id: "trail-6", metric: "trails", target: 6, icon: Route, accent: "blush" },
  { id: "tier-20", metric: "tier", target: 20, icon: Mountain, accent: "blush" },
  { id: "sessions-25", metric: "sessions", target: 25, icon: Zap, accent: "brand" },
  { id: "sessions-250", metric: "sessions", target: 250, icon: Trophy, accent: "sun" },
  { id: "sessions-500", metric: "sessions", target: 500, icon: Crown, accent: "blush" },
  { id: "palaces-5", metric: "palaces", target: 5, icon: Castle, accent: "mint" },
  { id: "palaces-10", metric: "palaces", target: 10, icon: Castle, accent: "sun" },
  { id: "streak-60", metric: "streak", target: 60, icon: Flame, accent: "blush" },
  { id: "streak-100", metric: "streak", target: 100, icon: Crown, accent: "sun" },
  { id: "days-30", metric: "days", target: 30, icon: Star, accent: "mint" },
  { id: "days-100", metric: "days", target: 100, icon: Medal, accent: "sun" },
  { id: "minutes-300", metric: "minutes", target: 300, icon: Clock, accent: "mint" },
  { id: "minutes-1000", metric: "minutes", target: 1000, icon: Clock, accent: "sun" },
  { id: "reviews-250", metric: "reviews", target: 250, icon: Repeat, accent: "brand" },
  { id: "reviews-500", metric: "reviews", target: 500, icon: Repeat, accent: "blush" },
  { id: "perfect-25", metric: "perfect", target: 25, icon: Gem, accent: "brand" },
  { id: "perfect-50", metric: "perfect", target: 50, icon: Gem, accent: "sun" },
  { id: "daily-60", metric: "daily", target: 60, icon: CalendarCheck, accent: "sun" },
  { id: "daily-100", metric: "daily", target: 100, icon: CalendarCheck, accent: "blush" },
  { id: "tier-30", metric: "tier", target: 30, icon: Mountain, accent: "sun" },
  { id: "tier-40", metric: "tier", target: 40, icon: Mountain, accent: "blush" },
  { id: "technique-5", metric: "techniques", target: 5, icon: Medal, accent: "mint" },
  { id: "weekly-1", metric: "weeks", target: 1, icon: Medal, accent: "mint" },
  { id: "weekly-4", metric: "weeks", target: 4, icon: Crown, accent: "sun" },
  { id: "weekly-12", metric: "weeks", target: 12, icon: Gem, accent: "blush" },
];

export interface AchievementState extends AchievementDef {
  value: number;
  earned: boolean;
}

export type MetricValues = Record<Metric, number>;

export function metricValues(
  summary: PracticeSummary,
  activity: Pick<ActivitySnapshot, "sessions" | "palaceCount" | "reviewEventCount">,
): MetricValues {
  return {
    sessions: summary.sessionCount,
    // The best streak counts, so a lapsed streak never takes an achievement away.
    streak: summary.longestStreak,
    techniques: summary.techniquesPracticed,
    palaces: activity.palaceCount,
    days: summary.practiceDays.size,
    minutes: Math.floor(summary.totalSeconds / 60),
    reviews: activity.reviewEventCount,
    perfect: activity.sessions.filter(
      (s) => (s.total_items ?? 0) > 0 && s.correct_items === s.total_items,
    ).length,
    daily: summary.dailyDays,
    tier: summary.bestTier,
    trails: summary.trailsDone,
    weeks: summary.weeksCleared,
  };
}

export function evaluateAchievements(values: MetricValues): AchievementState[] {
  return ACHIEVEMENTS.map((a) => ({
    ...a,
    value: Math.min(values[a.metric], a.target),
    earned: values[a.metric] >= a.target,
  }));
}

export interface LevelInfo {
  level: number;
  xp: number;
  /** XP gained inside the current level and the size of that level. */
  into: number;
  span: number;
  /** 0 to 11, picks the rank title (see RANK_FROM_LEVEL). */
  rank: number;
  /** Level at which the next title unlocks, or null at the top title. */
  nextRankLevel: number | null;
}

/** The level at which each title (ach.rank.N) is earned, in order. */
export const RANK_FROM_LEVEL = [1, 2, 3, 5, 7, 9, 12, 15, 19, 24, 30, 40] as const;

export function rankForLevel(level: number): number {
  let rank = 0;
  RANK_FROM_LEVEL.forEach((from, i) => {
    if (level >= from) rank = i;
  });
  return rank;
}

const xpForLevel = (level: number) => 50 * level * (level - 1);

/** XP comes from saved activity only. Level n starts at 50 * n * (n - 1) XP. */
export function levelFor(values: MetricValues, earnedCount: number): LevelInfo {
  const xp =
    values.sessions * 20 +
    values.reviews * 2 +
    values.minutes +
    values.palaces * 30 +
    earnedCount * 50;
  const level = Math.max(1, Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2));
  const start = xpForLevel(level);
  return {
    level,
    xp,
    into: xp - start,
    span: xpForLevel(level + 1) - start,
    rank: rankForLevel(level),
    nextRankLevel: RANK_FROM_LEVEL[rankForLevel(level) + 1] ?? null,
  };
}
