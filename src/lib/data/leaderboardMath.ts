import type { RankRow } from "./leaderboard";

export interface Standing {
  /** 1-based place, or null when the person has no score in this list. */
  position: number | null;
  /** Points needed to pass the next person up (1 more than the gap), or null when leading/absent. */
  toPass: { points: number; nickname: string } | null;
}

/** Where a person stands in a sorted list and how far they are from moving up. */
export function standingOf(rows: readonly RankRow[], userId: string): Standing {
  const index = rows.findIndex((row) => row.userId === userId);
  if (index === -1) return { position: null, toPass: null };
  const above = rows[index - 1];
  return {
    position: index + 1,
    toPass: above
      ? { points: above.score - rows[index].score + 1, nickname: above.nickname }
      : null,
  };
}
