import { useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { queryKeys } from "./keys";

export type ReviewRating = "again" | "hard" | "good" | "easy";

/** Logs how a recall attempt went. Scheduling the next review comes in a later stage. */
export function useRecordReview(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      memoryId: string;
      rating: ReviewRating;
      responseTimeMs: number;
    }) => {
      const { error } = await supabase.from("review_events").insert({
        user_id: userId,
        memory_item_id: input.memoryId,
        rating: input.rating,
        response_time_ms: Math.max(0, Math.round(input.responseTimeMs)),
      });
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.activity(userId) }),
  });
}
