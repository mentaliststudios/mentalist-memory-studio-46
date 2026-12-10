import { createLocalStore } from "./store";

/** How many sessions a day the person wants to do. */
export const GOAL_OPTIONS = [1, 2, 3, 5] as const;
export const DEFAULT_GOAL = 2;

export const parseGoal = (raw: unknown): number =>
  GOAL_OPTIONS.find((n) => n === raw) ?? DEFAULT_GOAL;

export const goalStore = createLocalStore<number>("mentalist-goal", DEFAULT_GOAL, parseGoal);

/** Progress towards the goal, capped at 100%. */
export function goalProgress(done: number, goal: number) {
  const safe = Math.max(1, goal);
  return { done, goal: safe, ratio: Math.min(1, done / safe), reached: done >= safe };
}
