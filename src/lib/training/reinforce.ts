import type { CompletedSession } from "@/lib/data/activity";

/** Games with at least this many recent sessions can be suggested. */
export const REINFORCE_MIN_SESSIONS = 2;
export const REINFORCE_RECENT = 5;
/** At or above this average accuracy a game counts as strong, so nothing is suggested. */
export const STRONG_PERCENT = 85;

export interface Reinforce {
  id: string;
  percent: number;
}

/**
 * The game where recent accuracy is lowest: the average of the latest few sessions that have
 * scores (sessions come newest first). Null when no game has enough data or all are strong.
 */
export function weakestGame(
  sessions: readonly CompletedSession[],
  gameIds: readonly string[],
): Reinforce | null {
  const known = new Set(gameIds);
  const recent = new Map<string, { right: number; total: number; n: number }>();
  for (const s of sessions) {
    if (s.session_type !== "training" || !known.has(s.activity_key)) continue;
    if (!s.total_items || s.total_items <= 0 || s.correct_items === null) continue;
    const entry = recent.get(s.activity_key) ?? { right: 0, total: 0, n: 0 };
    if (entry.n >= REINFORCE_RECENT) continue;
    entry.right += s.correct_items;
    entry.total += s.total_items;
    entry.n += 1;
    recent.set(s.activity_key, entry);
  }
  let worst: Reinforce | null = null;
  for (const [id, e] of recent) {
    if (e.n < REINFORCE_MIN_SESSIONS) continue;
    const percent = Math.round((e.right / e.total) * 100);
    if (worst === null || percent < worst.percent) worst = { id, percent };
  }
  return worst !== null && worst.percent < STRONG_PERCENT ? worst : null;
}
