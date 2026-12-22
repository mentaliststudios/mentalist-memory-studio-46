import type { CompletedSession } from "@/lib/data/activity";

/** The parts of a saved session that decide its XP. */
export type XpSession = Pick<CompletedSession, "duration_seconds"> &
  Partial<Pick<CompletedSession, "difficulty" | "total_items" | "correct_items">>;

/** Base XP of one session: 20 plus one per minute (the part counted inside level XP). */
export const baseSessionXp = (s: Pick<CompletedSession, "duration_seconds">) =>
  20 + Math.floor(Math.max(0, s.duration_seconds) / 60);

/** Extra XP for harder levels: Intermediate 3, Advanced 6, Expert 10, Tier N 2 each (max 20). */
export function difficultyXp(difficulty: string | null | undefined): number {
  switch (difficulty) {
    case "Intermediate":
      return 3;
    case "Advanced":
      return 6;
    case "Expert":
      return 10;
  }
  const tier = /^Tier (\d+)$/.exec(difficulty ?? "");
  if (tier) return Math.min(20, Number(tier[1]) * 2);
  return /^Daily \d+$/.test(difficulty ?? "") ? 5 : 0;
}

/** Extra XP on top of the base: +5 for 80% or better, +5 more for a perfect session, plus the level bonus. */
export function sessionBonusXp(s: XpSession): number {
  let bonus = difficultyXp(s.difficulty);
  const total = s.total_items ?? 0;
  if (total > 0) {
    const right = s.correct_items ?? 0;
    if (right / total >= 0.8) bonus += 5;
    if (right === total) bonus += 5;
  }
  return bonus;
}

/** All XP of one session; this is what weekly leagues and boosts use. */
export const sessionXp = (s: XpSession) => baseSessionXp(s) + sessionBonusXp(s);
