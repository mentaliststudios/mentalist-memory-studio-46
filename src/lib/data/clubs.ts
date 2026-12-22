import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export const CLUB_MAX = 30;
/** A club's weekly goal is this many points per member. */
export const CLUB_GOAL_PER_MEMBER = 100;
export const CLUB_NAME_PATTERN = /^[A-Za-z0-9 _.-]{3,24}$/;

export interface ClubMember {
  userId: string;
  nickname: string;
  title: string;
  frame: string;
  total: number;
  isOwner: boolean;
}

export interface MyClub {
  id: string;
  name: string;
  code: string;
  ownerId: string;
  members: ClubMember[];
}

export const clubGoal = (members: number) => members * CLUB_GOAL_PER_MEMBER;

/** My club and what each member scored between two days; null when I am not in a club. */
export const myClubQuery = (userId: string, from: string, to: string) =>
  queryOptions({
    queryKey: ["club", userId, from, to],
    queryFn: async (): Promise<MyClub | null> => {
      const { data: club, error } = await supabase
        .from("clubs")
        .select("id, name, code, owner_id")
        .maybeSingle();
      if (error) throw error;
      if (!club) return null;
      const { data, error: weekError } = await supabase.rpc("club_week", {
        p_from: from,
        p_to: to,
      });
      if (weekError) throw weekError;
      return {
        id: club.id,
        name: club.name,
        code: club.code,
        ownerId: club.owner_id,
        members: (data ?? []).map((m) => ({
          userId: m.user_id,
          nickname: m.nickname,
          title: m.title,
          frame: m.frame,
          total: Number(m.total),
          isOwner: m.is_owner,
        })),
      };
    },
    staleTime: 30_000,
  });

export interface ClubRow {
  id: string;
  name: string;
  members: number;
  total: number;
  mine: boolean;
}

export const clubBoardQuery = (from: string, to: string) =>
  queryOptions({
    queryKey: ["club-board", from, to],
    queryFn: async (): Promise<ClubRow[]> => {
      const { data, error } = await supabase.rpc("club_board", { p_from: from, p_to: to });
      if (error) throw error;
      return (data ?? []).map((c) => ({
        id: c.club_id,
        name: c.name,
        members: Number(c.members),
        total: Number(c.total),
        mine: c.mine,
      }));
    },
    staleTime: 60_000,
  });

/** The short reason code the database raised, or null. */
export function clubErrorCode(error: unknown): string | null {
  const message =
    typeof error === "object" && error !== null
      ? String((error as { message?: unknown }).message)
      : "";
  for (const code of ["club_full", "club_not_found", "club_name_taken", "already_in_club"]) {
    if (message.includes(code)) return code;
  }
  return null;
}

function useClubMutation<T>(run: (input: T) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["club"] });
      void queryClient.invalidateQueries({ queryKey: ["club-board"] });
    },
  });
}

export const useCreateClub = () =>
  useClubMutation(async (name: string) => {
    const { error } = await supabase.rpc("create_club", { p_name: name });
    if (error) throw error;
  });

export const useJoinClub = () =>
  useClubMutation(async (code: string) => {
    const { error } = await supabase.rpc("join_club", { p_code: code });
    if (error) throw error;
  });

/** Leaves my club (userId = me) or, as the owner, removes someone else. */
export const useLeaveClub = () =>
  useClubMutation(async (userId: string) => {
    const { error } = await supabase.from("club_members").delete().eq("user_id", userId);
    if (error) throw error;
  });
