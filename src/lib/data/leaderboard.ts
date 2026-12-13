import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { queryKeys } from "./keys";
import { nicknameProblem } from "./nicknameFilter";

/** Same rule as the database check: 3-20 letters, digits, dot, dash or underscore. */
export const NICKNAME_PATTERN = /^[A-Za-z0-9_.-]{3,20}$/;
export const isValidNickname = (value: string) => NICKNAME_PATTERN.test(value);

/** Valid shape and not blocked by the nickname filter. */
export const isNicknameAllowed = (value: string) =>
  isValidNickname(value) && nicknameProblem(value) === null;

type One<T> = T | T[] | null;
const one = <T>(value: One<T>): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

export interface RankRow {
  userId: string;
  nickname: string;
  score: number;
}

export const myRankingProfileQuery = (userId: string) =>
  queryOptions({
    queryKey: queryKeys.leaderboardMe(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leaderboard_profiles")
        .select("nickname")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return data?.nickname ?? null;
    },
  });

export const dayRankingQuery = (day: string) =>
  queryOptions({
    queryKey: queryKeys.leaderboardDay(day),
    queryFn: async (): Promise<RankRow[]> => {
      const { data, error } = await supabase
        .from("daily_scores")
        .select("user_id, score, leaderboard_profiles(nickname)")
        .eq("day", day)
        .order("score", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []).flatMap((row) => {
        const profile = one(row.leaderboard_profiles as One<{ nickname: string }>);
        return profile
          ? [{ userId: row.user_id, nickname: profile.nickname, score: row.score }]
          : [];
      });
    },
    staleTime: 30_000,
  });

export type RankRange = "today" | "week" | "month" | "all";
export type RankScope = "everyone" | "friends";

/**
 * Totals between two day keys, highest first (computed by the database, so they are exact).
 * With `userIds` only those people count (the friends board).
 */
export const rankingTotalsQuery = (from: string, to: string, userIds: string[] | null) =>
  queryOptions({
    queryKey: queryKeys.leaderboardTotals(
      from,
      to,
      userIds ? [...userIds].sort().join(",") : "all",
    ),
    queryFn: async (): Promise<RankRow[]> => {
      const { data, error } = await supabase.rpc("ranking_totals", {
        p_from: from,
        p_to: to,
        ...(userIds ? { p_user_ids: userIds } : {}),
      });
      if (error) throw error;
      return (data ?? []).map((row) => ({
        userId: row.user_id,
        nickname: row.nickname,
        score: Number(row.total),
      }));
    },
    staleTime: 30_000,
  });

export function useJoinRanking(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (nickname: string) => {
      const { error } = await supabase
        .from("leaderboard_profiles")
        .insert({ user_id: userId, nickname });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.leaderboardMe(userId) }),
  });
}

/** Leaving deletes the nickname and, through the foreign key, every saved score. */
export function useLeaveRanking(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("leaderboard_profiles").delete().eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.leaderboardMe(userId) });
      void queryClient.invalidateQueries({ queryKey: ["leaderboard-day"] });
    },
  });
}

export function useSubmitScore(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { day: string; score: number }) => {
      const { error } = await supabase
        .from("daily_scores")
        .upsert(
          { user_id: userId, day: input.day, score: input.score },
          { onConflict: "user_id,day" },
        );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leaderboard-day"] }),
  });
}

/** Postgres unique violation: the nickname is already taken. */
export const isNicknameTaken = (error: unknown) =>
  typeof error === "object" && error !== null && (error as { code?: string }).code === "23505";
