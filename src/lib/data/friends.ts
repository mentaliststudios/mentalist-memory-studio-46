import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { classifyFriendships, type FriendLists, type FriendshipRow } from "./friendsLogic";
import { queryKeys } from "./keys";

export interface FriendsData {
  lists: FriendLists;
  /** Nickname for every person that appears in the lists. */
  names: Record<string, string>;
}

export const friendsQuery = (userId: string) =>
  queryOptions({
    queryKey: queryKeys.friends(userId),
    queryFn: async (): Promise<FriendsData> => {
      const { data, error } = await supabase
        .from("friendships")
        .select("requester_id, addressee_id, status");
      if (error) throw error;
      const rows: FriendshipRow[] = (data ?? []).map((row) => ({
        requesterId: row.requester_id,
        addresseeId: row.addressee_id,
        status: row.status === "accepted" ? "accepted" : "pending",
      }));
      const lists = classifyFriendships(rows, userId);
      const ids = [...lists.friends, ...lists.incoming, ...lists.outgoing];
      const names: Record<string, string> = {};
      if (ids.length > 0) {
        const { data: profiles, error: namesError } = await supabase
          .from("leaderboard_profiles")
          .select("user_id, nickname")
          .in("user_id", ids);
        if (namesError) throw namesError;
        for (const p of profiles ?? []) names[p.user_id] = p.nickname;
      }
      return { lists, names };
    },
  });

/** Finds the id of the person with this nickname (not case-sensitive), or null. */
export async function findByNickname(nickname: string): Promise<string | null> {
  const wanted = nickname.trim().toLowerCase();
  const { data, error } = await supabase
    .from("leaderboard_profiles")
    .select("user_id, nickname")
    // ilike treats "_" as a wildcard, so the exact match is checked again below.
    .ilike("nickname", wanted)
    .limit(10);
  if (error) throw error;
  return (data ?? []).find((p) => p.nickname.toLowerCase() === wanted)?.user_id ?? null;
}

function useFriendsMutation<T>(userId: string, run: (input: T) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["friends"] }),
    // Keep the lists honest even when a request fails halfway.
    onError: () => queryClient.invalidateQueries({ queryKey: queryKeys.friends(userId) }),
  });
}

export function useSendRequest(userId: string) {
  return useFriendsMutation(userId, async (addresseeId: string) => {
    const { error } = await supabase
      .from("friendships")
      .insert({ requester_id: userId, addressee_id: addresseeId });
    if (error) throw error;
  });
}

export function useAcceptRequest(userId: string) {
  return useFriendsMutation(userId, async (requesterId: string) => {
    const { error } = await supabase
      .from("friendships")
      .update({ status: "accepted" })
      .eq("requester_id", requesterId)
      .eq("addressee_id", userId);
    if (error) throw error;
  });
}

/** Cancels my request, declines a request to me, or removes a friend. */
export function useRemoveFriendship(userId: string) {
  return useFriendsMutation(userId, async (otherId: string) => {
    const { error } = await supabase
      .from("friendships")
      .delete()
      .or(
        `and(requester_id.eq.${userId},addressee_id.eq.${otherId}),and(requester_id.eq.${otherId},addressee_id.eq.${userId})`,
      );
    if (error) throw error;
  });
}
