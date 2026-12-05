import { useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { TrainingResult } from "@/lib/training/exercises";
import { percent } from "@/lib/training/exercises";
import { queryKeys } from "./keys";

export interface FinishedTraining {
  activityKey: string;
  level: string;
  startedAt: Date;
  result: TrainingResult;
}

/** Saves one completed training session for the signed-in user (progress and dashboard read it). */
export function useSaveTraining(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ activityKey, level, startedAt, result }: FinishedTraining) => {
      const now = new Date();
      const correct = Math.max(0, Math.min(result.correct, result.total));
      const { error } = await supabase.from("practice_sessions").insert({
        user_id: userId,
        session_type: "training",
        activity_key: activityKey,
        difficulty: level,
        status: "completed",
        started_at: startedAt.toISOString(),
        completed_at: now.toISOString(),
        duration_seconds: Math.max(0, Math.round((now.getTime() - startedAt.getTime()) / 1000)),
        score: percent(correct, result.total),
        total_items: result.total,
        correct_items: correct,
        result_data: result.details,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.activity(userId) });
    },
  });
}
