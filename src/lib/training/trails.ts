import type { Trail, TrailStep } from "@/config/trails";
import type { CompletedSession } from "@/lib/data/activity";

import { highestTierCleared } from "./tiers";

export interface StepState extends TrailStep {
  done: boolean;
  /** The next step to play. Later steps stay locked until it is done. */
  current: boolean;
}

export interface TrailState {
  id: Trail["id"];
  steps: StepState[];
  doneCount: number;
  complete: boolean;
}

/** A step is done once that game's highest cleared Climb tier reaches the step's tier. */
export function trailState(trail: Trail, sessions: readonly CompletedSession[]): TrailState {
  const cleared = new Map<string, number>();
  const clearedFor = (id: string) => {
    if (!cleared.has(id)) cleared.set(id, highestTierCleared(sessions, id));
    return cleared.get(id) ?? 0;
  };
  let currentSet = false;
  const steps = trail.steps.map((step) => {
    const done = clearedFor(step.category) >= step.tier;
    const current = !done && !currentSet;
    if (current) currentSet = true;
    return { ...step, done, current };
  });
  const doneCount = steps.filter((s) => s.done).length;
  return { id: trail.id, steps, doneCount, complete: doneCount === steps.length };
}

export const completedTrails = (
  trailList: readonly Trail[],
  sessions: readonly CompletedSession[],
) => trailList.filter((t) => trailState(t, sessions).complete).length;
