import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { selectDueCards, type DueCandidate } from "@/lib/palace/due";
import { nextSchedule, type ReviewRating } from "@/lib/palace/scheduling";
import { queryKeys } from "./keys";
import { MEMORY_COLUMNS, toStopMemories, type MemoryRow } from "./memories";

export type { ReviewRating };

type One<T> = T | T[] | null;
const one = <T>(value: One<T>): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

interface DueRow extends MemoryRow {
  review_schedule: One<{ due_at: string }>;
  palace_locations: One<{
    name: string;
    palace_rooms: One<{ name: string }>;
  }>;
}

const DUE_COLUMNS = `${MEMORY_COLUMNS}, review_schedule(due_at), palace_locations(name, palace_rooms(name))`;

/** Memories that are due now, or have never been reviewed, with the place they live in. */
export const dueReviewsQuery = (userId: string) =>
  queryOptions({
    queryKey: queryKeys.dueReviews(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("memory_items")
        .select(DUE_COLUMNS)
        .eq("user_id", userId)
        .eq("status", "active")
        .is("archived_at", null)
        .limit(1000);
      if (error) throw error;

      const rows = data as unknown as DueRow[];
      const candidates: DueCandidate[] = [];
      for (const row of rows) {
        const [memory] = toStopMemories([row]);
        const stop = one(row.palace_locations);
        const room = stop ? one(stop.palace_rooms) : null;
        if (!memory || !stop || !room) continue;
        candidates.push({
          memory,
          roomName: room.name,
          stopName: stop.name,
          dueAt: one(row.review_schedule)?.due_at ?? null,
        });
      }
      return { ...selectDueCards(candidates, new Date()), memoryCount: candidates.length };
    },
  });

/** Saves how a recall attempt went and schedules the memory's next review. */
export function useRecordReview(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      memoryId: string;
      rating: ReviewRating;
      responseTimeMs: number;
    }) => {
      const now = new Date();
      const current = await supabase
        .from("review_schedule")
        .select("due_at, interval_days, ease_factor, repetitions, lapses")
        .eq("memory_item_id", input.memoryId)
        .eq("user_id", userId)
        .maybeSingle();
      if (current.error) throw current.error;

      const previous = current.data
        ? {
            intervalDays: Number(current.data.interval_days),
            easeFactor: Number(current.data.ease_factor),
            repetitions: current.data.repetitions,
            lapses: current.data.lapses,
          }
        : null;
      const next = nextSchedule(previous, input.rating, now);

      // The schedule is the source of truth, so it is saved first and its error is fatal.
      const saved = await supabase.from("review_schedule").upsert(
        {
          user_id: userId,
          memory_item_id: input.memoryId,
          due_at: next.dueAt.toISOString(),
          interval_days: next.intervalDays,
          ease_factor: next.easeFactor,
          repetitions: next.repetitions,
          lapses: next.lapses,
          last_reviewed_at: now.toISOString(),
        },
        { onConflict: "memory_item_id" },
      );
      if (saved.error) throw saved.error;

      // The event is a log for statistics. A failure here must not re-run the schedule on retry.
      await supabase.from("review_events").insert({
        user_id: userId,
        memory_item_id: input.memoryId,
        rating: input.rating,
        response_time_ms: Math.max(0, Math.round(input.responseTimeMs)),
        previous_due_at: current.data?.due_at ?? null,
        next_due_at: next.dueAt.toISOString(),
        interval_days: next.intervalDays,
      });
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.activity(userId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dueReviews(userId) }),
      ]),
  });
}
