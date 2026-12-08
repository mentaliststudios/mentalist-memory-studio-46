import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { nextSchedule, type ReviewRating } from "@/lib/palace/scheduling";
import { queryKeys } from "./keys";
import type { MethodItemValues } from "./validation";

export interface MethodItem {
  id: string;
  techniqueId: string;
  prompt: string;
  answer: string;
  notes: string | null;
  dueAt: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  createdAt: string;
}

const COLUMNS =
  "id, technique_id, prompt, answer, notes, due_at, interval_days, ease_factor, repetitions, lapses, created_at";
/** Most items loaded per method; the API returns at most 1000 rows anyway. */
export const METHOD_ITEMS_LIMIT = 500;

interface Row {
  id: string;
  technique_id: string;
  prompt: string;
  answer: string;
  notes: string | null;
  due_at: string;
  interval_days: number | string;
  ease_factor: number | string;
  repetitions: number;
  lapses: number;
  created_at: string;
}

const toItem = (r: Row): MethodItem => ({
  id: r.id,
  techniqueId: r.technique_id,
  prompt: r.prompt,
  answer: r.answer,
  notes: r.notes,
  dueAt: r.due_at,
  intervalDays: Number(r.interval_days),
  easeFactor: Number(r.ease_factor),
  repetitions: r.repetitions,
  lapses: r.lapses,
  createdAt: r.created_at,
});

export const isDue = (item: Pick<MethodItem, "dueAt">, now = new Date()): boolean =>
  new Date(item.dueAt).getTime() <= now.getTime();

/** The signed-in user's saved items for one method, newest first. */
export const methodItemsQuery = (userId: string, techniqueId: string) =>
  queryOptions({
    queryKey: queryKeys.methodItems(userId, techniqueId),
    queryFn: async (): Promise<MethodItem[]> => {
      const { data, error } = await supabase
        .from("method_items")
        .select(COLUMNS)
        .eq("user_id", userId)
        .eq("technique_id", techniqueId)
        .order("created_at", { ascending: false })
        .limit(METHOD_ITEMS_LIMIT);
      if (error) throw error;
      return (data as Row[]).map(toItem);
    },
  });

export type MethodSummary = Record<string, { saved: number; due: number }>;

/** Saved and due counts per method, for the library cards. */
export const methodSummaryQuery = (userId: string) =>
  queryOptions({
    queryKey: queryKeys.methodSummary(userId),
    queryFn: async (): Promise<MethodSummary> => {
      const { data, error } = await supabase
        .from("method_items")
        .select("technique_id, due_at")
        .eq("user_id", userId)
        .limit(1000);
      if (error) throw error;
      const now = new Date();
      const out: MethodSummary = {};
      for (const row of data) {
        const entry = (out[row.technique_id] ??= { saved: 0, due: 0 });
        entry.saved += 1;
        if (isDue({ dueAt: row.due_at }, now)) entry.due += 1;
      }
      return out;
    },
    staleTime: 60 * 1000,
  });

function useRefresh(userId: string, techniqueId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.methodItems(userId, techniqueId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.methodSummary(userId) }),
    ]);
}

/** Creates an item, or updates the one with `id`. */
export function useSaveMethodItem(userId: string, techniqueId: string) {
  const refresh = useRefresh(userId, techniqueId);
  return useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: MethodItemValues }) => {
      const fields = {
        prompt: values.prompt,
        answer: values.answer,
        notes: values.notes || null,
      };
      const result = id
        ? await supabase.from("method_items").update(fields).eq("id", id).eq("user_id", userId)
        : await supabase
            .from("method_items")
            .insert({ ...fields, user_id: userId, technique_id: techniqueId });
      if (result.error) throw result.error;
    },
    onSuccess: refresh,
  });
}

/** Saves many items at once (import). The caller checks the per-method limit first. */
export function useImportMethodItems(userId: string, techniqueId: string) {
  const refresh = useRefresh(userId, techniqueId);
  return useMutation({
    mutationFn: async (values: MethodItemValues[]) => {
      const rows = values.map((v) => ({
        prompt: v.prompt,
        answer: v.answer,
        notes: v.notes || null,
        user_id: userId,
        technique_id: techniqueId,
      }));
      for (let from = 0; from < rows.length; from += 100) {
        const { error } = await supabase.from("method_items").insert(rows.slice(from, from + 100));
        if (error) throw error;
      }
    },
    onSuccess: refresh,
  });
}

export function useDeleteMethodItem(userId: string, techniqueId: string) {
  const refresh = useRefresh(userId, techniqueId);
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("method_items")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: refresh,
  });
}

/** Saves how a recall went and schedules the item's next review. */
export function useReviewMethodItem(userId: string, techniqueId: string) {
  const refresh = useRefresh(userId, techniqueId);
  return useMutation({
    mutationFn: async ({ item, rating }: { item: MethodItem; rating: ReviewRating }) => {
      const now = new Date();
      const next = nextSchedule(
        {
          intervalDays: item.intervalDays,
          easeFactor: item.easeFactor,
          repetitions: item.repetitions,
          lapses: item.lapses,
        },
        rating,
        now,
      );
      const { error } = await supabase
        .from("method_items")
        .update({
          due_at: next.dueAt.toISOString(),
          interval_days: next.intervalDays,
          ease_factor: next.easeFactor,
          repetitions: next.repetitions,
          lapses: next.lapses,
          last_reviewed_at: now.toISOString(),
        })
        .eq("id", item.id)
        .eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: refresh,
  });
}

/** Logs a finished sitting (a review or a practice) so Progress and the Dashboard count it. */
function useLogSession(userId: string, techniqueId: string, sessionType: "review" | "practice") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { startedAt: Date; total: number; correct: number }) => {
      const now = new Date();
      const correct = Math.max(0, Math.min(input.correct, input.total));
      const { error } = await supabase.from("practice_sessions").insert({
        user_id: userId,
        session_type: sessionType,
        activity_key: techniqueId,
        status: "completed",
        started_at: input.startedAt.toISOString(),
        completed_at: now.toISOString(),
        duration_seconds: Math.max(
          0,
          Math.round((now.getTime() - input.startedAt.getTime()) / 1000),
        ),
        score: input.total > 0 ? Math.round((correct / input.total) * 100) : 0,
        total_items: input.total,
        correct_items: correct,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.activity(userId) }),
  });
}

export const useLogReviewSession = (userId: string, techniqueId: string) =>
  useLogSession(userId, techniqueId, "review");

export const useLogPracticeSession = (userId: string, techniqueId: string) =>
  useLogSession(userId, techniqueId, "practice");
