import type { CompletedSession } from "@/lib/data/activity";

import { CLEAR_PERCENT } from "./mastery";
import type { TrainingLevel } from "./exercises";

/**
 * Climb mode: an endless ladder. Tier 1 is as easy as Beginner and every tier is a little harder,
 * so there is always a next step. Each function returns the same shape as the fixed levels.
 */
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
/** Every second tier from tier 4 on is played backwards, so the habit keeps changing. */
const backwardAt = (tier: number) => tier >= 4 && tier % 2 === 0;

export function visualTier(tier: number) {
  const size = clamp(3 + Math.floor((tier - 1) / 3), 3, 7);
  const lit = clamp(2 + tier, 3, Math.floor(size * size * 0.4));
  return { size, lit, viewMs: clamp(3200 - tier * 80, 1500, 3200), rounds: 3 };
}

export function sequenceTier(tier: number) {
  const base = clamp(3 + tier, 4, 14);
  return {
    lengths: [base, clamp(base + 1, 5, 15), clamp(base + 2, 6, 16)],
    reverse: backwardAt(tier),
    stepMs: clamp(850 - tier * 25, 320, 850),
  };
}

export function wordsTier(tier: number) {
  const count = clamp(5 + tier, 6, 40);
  return {
    count,
    studyMs: clamp(14000 + count * 1000, 20000, 60000),
    backward: backwardAt(tier),
    rounds: 2,
  };
}

export function associationTier(tier: number) {
  const pairs = clamp(3 + tier, 4, 20);
  const extra = Math.max(0, tier - 9);
  return {
    pairs,
    studyMs: clamp(15000 + pairs * 2500 - extra * 2000, 18000, 60000),
    rounds: clamp(2 + Math.floor(extra / 3), 2, 5),
  };
}

export function patternTier(tier: number) {
  const size = tier >= 8 ? 5 : tier >= 3 ? 4 : 3;
  const first = clamp(2 + tier, 3, 18);
  return {
    size,
    lengths: [first, first + 1, first + 2],
    stepMs: clamp(800 - tier * 25, 300, 800),
  };
}

export function namesTier(tier: number) {
  const people = clamp(2 + tier, 3, 16);
  return {
    people,
    studyMs: clamp(10000 + people * 3000, 18000, 60000),
    rounds: tier >= 10 ? 3 : 2,
  };
}

export function matchTier(tier: number) {
  return { pairs: clamp(3 + Math.ceil(tier / 2), 4, 15) };
}

export function missingTier(tier: number) {
  const count = clamp(3 + tier, 4, 16);
  return {
    count,
    studyMs: clamp(3500 + count * 600 - tier * 40, 4000, 11000),
    rounds: clamp(5 + Math.floor(tier / 4), 5, 10),
  };
}

export function orderTier(tier: number) {
  const count = clamp(3 + tier, 4, 14);
  return {
    count,
    studyMs: clamp(3000 + count * 700, 4500, 11000),
    rounds: tier >= 8 ? 5 : 4,
  };
}

export function codesTier(tier: number) {
  const pairs = clamp(2 + Math.ceil(tier * 0.7), 3, 12);
  return {
    pairs,
    studyMs: clamp(4000 + pairs * 1800, 7000, 24000),
    rounds: 2,
  };
}

export function countTier(tier: number) {
  return {
    maxDots: clamp(6 + tier, 7, 30),
    flashMs: clamp(1900 - tier * 90, 600, 1900),
    rounds: 6,
  };
}

export const TIER_PREFIX = "Tier ";

/** What is stored as the session's difficulty, e.g. "Tier 7". */
export const tierLabel = (tier: number) => `${TIER_PREFIX}${tier}`;

export function parseTier(difficulty: string | null | undefined): number | null {
  const match = /^Tier (\d{1,3})$/.exec(difficulty ?? "");
  return match ? Number(match[1]) : null;
}

/** Highest tier cleared (at least CLEAR_PERCENT) in one category; 0 when none yet. */
export function highestTierCleared(
  sessions: readonly CompletedSession[],
  categoryId: string,
): number {
  let best = 0;
  for (const s of sessions) {
    if (s.session_type !== "training" || s.activity_key !== categoryId) continue;
    const tier = parseTier(s.difficulty);
    if (tier === null || !s.total_items) continue;
    const pct = Math.round(((s.correct_items ?? 0) / s.total_items) * 100);
    if (pct >= CLEAR_PERCENT) best = Math.max(best, tier);
  }
  return best;
}

export const nextTier = (cleared: number) => cleared + 1;

/** The fixed level a tier plays like, used only to pick a sensible starting tier. */
export const TIER_OF_LEVEL: Record<TrainingLevel, number> = {
  Beginner: 1,
  Intermediate: 3,
  Advanced: 6,
  Expert: 9,
};

export function storyTier(tier: number) {
  return {
    stories: tier >= 6 ? 3 : 2,
    readMs: clamp(42000 - tier * 1800, 15000, 42000),
  };
}
