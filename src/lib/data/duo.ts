import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { addDays } from "@/lib/data/stats";
import type { DayScore } from "./duoLogic";

/** The last 60 days of public daily points for a pair of friends. */
export const duoScoresQuery = (userId: string, friendId: string, today: string) =>
  queryOptions({
    queryKey: ["duo-scores", userId, friendId, today],
    queryFn: async (): Promise<{ mine: DayScore[]; theirs: DayScore[] }> => {
      const { data, error } = await supabase
        .from("daily_scores")
        .select("user_id, day, score")
        .in("user_id", [userId, friendId])
        .gte("day", addDays(today, -60))
        .lte("day", today);
      if (error) throw error;
      const rows = data ?? [];
      const pick = (id: string) =>
        rows.filter((r) => r.user_id === id).map((r) => ({ day: r.day, score: r.score }));
      return { mine: pick(userId), theirs: pick(friendId) };
    },
    staleTime: 60_000,
  });
