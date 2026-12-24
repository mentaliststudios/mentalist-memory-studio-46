import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

/** Record boards, in the order they are shown. `unit` picks how the value is written. */
export const RECORD_KINDS = [
  { id: "flashcards", unit: "n" },
  { id: "items", unit: "n" },
  { id: "memories", unit: "n" },
  { id: "palaces", unit: "n" },
  { id: "reviews", unit: "n" },
  { id: "sessions", unit: "n" },
  { id: "minutes", unit: "min" },
  { id: "perfect", unit: "n" },
  { id: "fastest_perfect", unit: "s" },
  { id: "longest_session", unit: "min" },
  { id: "sessions_in_day", unit: "n" },
  { id: "active_days", unit: "n" },
  { id: "best_streak", unit: "d" },
  { id: "best_day", unit: "pts" },
  { id: "total_points", unit: "pts" },
] as const;
export type RecordKind = (typeof RECORD_KINDS)[number]["id"];

export interface RecordRow {
  pos: number;
  userId: string;
  nickname: string;
  title: string;
  frame: string;
  value: number;
  isMe: boolean;
}

export const recordBoardQuery = (kind: RecordKind) =>
  queryOptions({
    queryKey: ["record-board", kind],
    queryFn: async (): Promise<RecordRow[]> => {
      const { data, error } = await supabase.rpc("record_board", { p_kind: kind });
      if (error) throw error;
      return (data ?? []).map((r) => ({
        pos: Number(r.pos),
        userId: r.uid,
        nickname: r.nickname,
        title: r.title,
        frame: r.frame,
        value: Number(r.val),
        isMe: r.is_me,
      }));
    },
    staleTime: 60_000,
  });
