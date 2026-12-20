export const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365] as const;

/** The highest milestone a streak has reached (0 when none yet). */
export function milestoneFor(streak: number): number {
  let top = 0;
  for (const m of STREAK_MILESTONES) if (streak >= m) top = m;
  return top;
}

/** A milestone to celebrate: the streak just passed one higher than the last one celebrated. */
export function newMilestone(lastCelebrated: number, streak: number): number | null {
  const now = milestoneFor(streak);
  return now > lastCelebrated ? now : null;
}
