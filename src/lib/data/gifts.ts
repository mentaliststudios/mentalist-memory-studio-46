import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { GiftKind } from "@/lib/goals/chests";

export interface GiftRow {
  id: string;
  senderId: string;
  kind: string;
  createdAt: string;
}

/** Gifts waiting for me (not opened yet), newest first. */
export const receivedGiftsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["gifts-received", userId],
    queryFn: async (): Promise<GiftRow[]> => {
      const { data, error } = await supabase
        .from("gifts")
        .select("id, sender_id, kind, created_at")
        .eq("receiver_id", userId)
        .is("claimed_at", null)
        .order("created_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      return (data ?? []).map((g) => ({
        id: g.id,
        senderId: g.sender_id,
        kind: g.kind,
        createdAt: g.created_at,
      }));
    },
    staleTime: 30_000,
  });

export function useSendGift(userId: string) {
  return useMutation({
    mutationFn: async (input: { receiverId: string; kind: GiftKind }) => {
      const { error } = await supabase
        .from("gifts")
        .insert({ sender_id: userId, receiver_id: input.receiverId, kind: input.kind });
      if (error) throw error;
    },
  });
}

/** Marks a gift as opened. Resolves false when it was already opened (nothing changed). */
export function useOpenGift(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (giftId: string): Promise<boolean> => {
      const { data, error } = await supabase
        .from("gifts")
        .update({ claimed_at: new Date().toISOString() })
        .eq("id", giftId)
        .eq("receiver_id", userId)
        .is("claimed_at", null)
        .select("id");
      if (error) throw error;
      return (data ?? []).length > 0;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["gifts-received", userId] }),
  });
}
