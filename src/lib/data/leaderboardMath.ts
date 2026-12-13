import type { RankRow } from "./leaderboard";

export interface DayScoreRow {
  userId: string;
  nickname: string;
  score: number;
}

/** Adds each person's scores over the rows given, highest total first (ties by nickname). */
export function aggregateScores(rows: readonly DayScoreRow[]): RankRow[] {
  const totals = new Map<string, RankRow>();
  for (const row of rows) {
    const current = totals.get(row.userId);
    if (current) current.score += row.score;
    else totals.set(row.userId, { userId: row.userId, nickname: row.nickname, score: row.score });
  }
  return [...totals.values()].sort(
    (a, b) => b.score - a.score || a.nickname.localeCompare(b.nickname),
  );
}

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
