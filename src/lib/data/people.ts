import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export interface PersonHit {
  userId: string;
  nickname: string;
  title: string;
  frame: string;
}

export const searchPeopleQuery = (query: string) =>
  queryOptions({
    queryKey: ["people-search", query],
    queryFn: async (): Promise<PersonHit[]> => {
      const { data, error } = await supabase.rpc("search_profiles", {
        p_query: query,
        p_limit: 8,
      });
      if (error) throw error;
      return (data ?? []).map((p) => ({
        userId: p.user_id,
        nickname: p.nickname,
        title: p.title,
        frame: p.frame,
      }));
    },
    enabled: query.trim().length >= 2,
    staleTime: 30_000,
  });

export interface PublicProfile extends PersonHit {
  bio: string;
  joined: string;
  total: number;
  activeDays: number;
  bestDay: number;
  clubName: string | null;
}

export const publicProfileQuery = (userId: string | null) =>
  queryOptions({
    queryKey: ["public-profile", userId],
    queryFn: async (): Promise<PublicProfile | null> => {
      const { data, error } = await supabase.rpc("public_profile", { p_user_id: userId ?? "" });
      if (error) throw error;
      const p = data?.[0];
      if (!p) return null;
      return {
        userId: p.user_id,
        nickname: p.nickname,
        title: p.title,
        frame: p.frame,
        bio: p.bio,
        joined: p.joined,
        total: Number(p.total),
        activeDays: Number(p.active_days),
        bestDay: p.best_day,
        clubName: p.club_name,
      };
    },
    enabled: userId !== null,
  });

/** Saves the title, frame and short bio that other people see. */
export function useSaveIdentity(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { title?: string; frame?: string; bio?: string }) => {
      const { error } = await supabase
        .from("leaderboard_profiles")
        .update(input)
        .eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["public-profile"] });
      void queryClient.invalidateQueries({ queryKey: ["club"] });
    },
  });
}

export const myIdentityQuery = (userId: string) =>
  queryOptions({
    queryKey: ["my-identity", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leaderboard_profiles")
        .select("nickname, title, frame, bio")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
