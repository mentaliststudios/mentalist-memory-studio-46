import type { StopMemory } from "@/lib/data/memories";
import type { PalaceDetail, PalaceLocation, PalaceRoom } from "@/lib/data/rooms";

export interface StudyStep {
  room: PalaceRoom;
  stop: PalaceLocation;
  memories: StopMemory[];
}

/** Stops in walking order (room order, then stop order) that hold at least one memory. */
export function buildWalkthrough(palace: PalaceDetail): StudyStep[] {
  const steps: StudyStep[] = [];
  for (const room of palace.rooms) {
    for (const stop of room.locations) {
      if (stop.memories.length) steps.push({ room, stop, memories: stop.memories });
    }
  }
  return steps;
}

export interface RecallCard {
  memory: StopMemory;
  room: PalaceRoom;
  stop: PalaceLocation;
  /** What to ask. Uses the practice question when there is one. */
  prompt: string;
  /** What to reveal after the attempt. */
  answer: string;
}

export const DEFAULT_RECALL_PROMPT = "What did you place at this stop?";

/** One card per memory, in walking order, so the path through the palace is the cue. */
export function buildRecallDeck(palace: PalaceDetail): RecallCard[] {
  return buildWalkthrough(palace).flatMap((step) =>
    step.memories.map((memory) => ({
      memory,
      room: step.room,
      stop: step.stop,
      prompt: memory.recallPrompt ?? DEFAULT_RECALL_PROMPT,
      answer: memory.recallAnswer ?? memory.title,
    })),
  );
}

export type RecallRating = "again" | "hard" | "good" | "easy";

export function tallyRatings(ratings: RecallRating[]): Record<RecallRating, number> {
  const tally: Record<RecallRating, number> = { again: 0, hard: 0, good: 0, easy: 0 };
  for (const rating of ratings) tally[rating] += 1;
  return tally;
}
