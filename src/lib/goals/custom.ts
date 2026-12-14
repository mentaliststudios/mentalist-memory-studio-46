import { createLocalStore } from "./store";
import type { ChallengeKind } from "@/lib/training/weekly";

/** The person's own weekly goals, kept on this device. */
export interface CustomGoal {
  id: string;
  kind: ChallengeKind;
  target: number;
}

export const MAX_GOALS = 5;

/** Highest target allowed for each kind, so a typo cannot make a goal impossible. */
export const MAX_TARGET: Record<ChallengeKind, number> = {
  sessions: 100,
  days: 7,
  games: 10,
  minutes: 600,
  perfect: 50,
  daily: 7,
};
export const GOAL_KINDS = Object.keys(MAX_TARGET) as ChallengeKind[];

export const clampTarget = (kind: ChallengeKind, target: number): number =>
  Math.max(1, Math.min(MAX_TARGET[kind], Math.round(Number.isFinite(target) ? target : 1)));

/** Reads what was stored; anything odd is dropped. */
export function parseGoals(raw: unknown): CustomGoal[] {
  if (!Array.isArray(raw)) return [];
  const goals: CustomGoal[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const { id, kind, target } = item as Record<string, unknown>;
    if (typeof id !== "string" || id.length === 0 || id.length > 40) continue;
    if (!GOAL_KINDS.includes(kind as ChallengeKind) || typeof target !== "number") continue;
    goals.push({
      id,
      kind: kind as ChallengeKind,
      target: clampTarget(kind as ChallengeKind, target),
    });
    if (goals.length === MAX_GOALS) break;
  }
  return goals;
}

/** Adds a goal unless the list is full or the same kind and target already exists. */
export function addGoal(
  goals: readonly CustomGoal[],
  kind: ChallengeKind,
  target: number,
  id: string,
): CustomGoal[] {
  const safe = clampTarget(kind, target);
  if (goals.length >= MAX_GOALS) return [...goals];
  if (goals.some((g) => g.kind === kind && g.target === safe)) return [...goals];
  return [...goals, { id, kind, target: safe }];
}

export const removeGoal = (goals: readonly CustomGoal[], id: string): CustomGoal[] =>
  goals.filter((g) => g.id !== id);

export const customGoalsStore = createLocalStore<CustomGoal[]>(
  "mentalist-custom-goals",
  [],
  parseGoals,
);
