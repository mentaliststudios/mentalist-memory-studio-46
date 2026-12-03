import type { StopMemory } from "@/lib/data/memories";
import { toRecallCard, type RecallCard } from "./study";

export interface DueCandidate {
  memory: StopMemory;
  roomName: string;
  stopName: string;
  /** Null when the memory has never been reviewed. */
  dueAt: string | null;
}

export const REVIEW_SESSION_SIZE = 20;

/** Memories to review now: overdue ones first (oldest due first), then never-reviewed ones. */
export function selectDueCards(
  candidates: DueCandidate[],
  now: Date,
  limit = REVIEW_SESSION_SIZE,
): { cards: RecallCard[]; totalDue: number } {
  const due = candidates.filter((c) => c.dueAt === null || new Date(c.dueAt) <= now);
  due.sort((a, b) => {
    if (a.dueAt && b.dueAt) return a.dueAt.localeCompare(b.dueAt);
    if (a.dueAt) return -1;
    if (b.dueAt) return 1;
    return a.memory.createdAt.localeCompare(b.memory.createdAt);
  });
  return {
    cards: due.slice(0, limit).map((c) => toRecallCard(c.memory, c.roomName, c.stopName)),
    totalDue: due.length,
  };
}
