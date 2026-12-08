import type { CompletedSession } from "@/lib/data/activity";
import type { TrainingLevel } from "./exercises";

export const LEVEL_ORDER: TrainingLevel[] = ["Beginner", "Intermediate", "Advanced"];

/** A level counts as cleared at this score, which also unlocks the recommendation of the next. */
export const CLEAR_PERCENT = 70;

export type BestByLevel = Partial<Record<TrainingLevel, number>>;

const isLevel = (value: string | null): value is TrainingLevel =>
  value === "Beginner" || value === "Intermediate" || value === "Advanced";

/** Best score (0-100) per level for one training category, from saved sessions only. */
export function bestByLevel(
  sessions: readonly CompletedSession[],
  categoryId: string,
): BestByLevel {
  const best: BestByLevel = {};
  for (const s of sessions) {
    if (s.session_type !== "training" || s.activity_key !== categoryId) continue;
    if (!isLevel(s.difficulty) || !s.total_items) continue;
    const pct = Math.round(((s.correct_items ?? 0) / s.total_items) * 100);
    best[s.difficulty] = Math.max(best[s.difficulty] ?? 0, pct);
  }
  return best;
}

/** 0 to 3 stars for a score; no score means no stars. */
export function starsFor(pct: number | undefined): 0 | 1 | 2 | 3 {
  if (pct === undefined) return 0;
  if (pct >= 90) return 3;
  if (pct >= 75) return 2;
  if (pct >= 50) return 1;
  return 0;
}

/** The first level not yet cleared; once all are cleared, the hardest one. */
export function recommendedLevel(best: BestByLevel): TrainingLevel {
  return LEVEL_ORDER.find((level) => (best[level] ?? 0) < CLEAR_PERCENT) ?? "Advanced";
}

export function totalStars(best: BestByLevel): number {
  return LEVEL_ORDER.reduce((sum, level) => sum + starsFor(best[level]), 0);
}

export const MAX_STARS = LEVEL_ORDER.length * 3;
