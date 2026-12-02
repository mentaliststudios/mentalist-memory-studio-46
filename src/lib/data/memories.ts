import { useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { NotFoundError } from "./errors";
import { queryKeys } from "./keys";
import type { MemoryValues } from "./validation";

/** Columns of memory_items that the palace page needs. */
export const MEMORY_COLUMNS =
  "id, title, source_text, recall_prompt, recall_answer, mnemonic, visual_association, status, archived_at, created_at";

export interface StopMemory {
  id: string;
  title: string;
  sourceText: string | null;
  recallPrompt: string | null;
  recallAnswer: string | null;
  mnemonic: string | null;
  visualAssociation: string | null;
  createdAt: string;
}

export interface MemoryRow {
  id: string;
  title: string;
  source_text: string | null;
  recall_prompt: string | null;
  recall_answer: string | null;
  mnemonic: string | null;
  visual_association: string | null;
  status: string;
  archived_at: string | null;
  created_at: string;
}

/** Active memories only, oldest first, so a stop keeps the order they were added in. */
export function toStopMemories(rows: MemoryRow[] | null): StopMemory[] {
  return (rows ?? [])
    .filter((row) => row.status === "active" && row.archived_at === null)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((row) => ({
      id: row.id,
      title: row.title,
      sourceText: row.source_text,
      recallPrompt: row.recall_prompt,
      recallAnswer: row.recall_answer,
      mnemonic: row.mnemonic,
      visualAssociation: row.visual_association,
      createdAt: row.created_at,
    }));
}

const orNull = (value: string) => value || null;

function toColumns(values: MemoryValues) {
  return {
    title: values.title,
    source_text: orNull(values.sourceText),
    recall_prompt: orNull(values.recallPrompt),
    recall_answer: orNull(values.recallAnswer),
    mnemonic: orNull(values.mnemonic),
    visual_association: orNull(values.visualAssociation),
  };
}

function useInvalidatePalace(userId: string, palaceId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.palace(userId, palaceId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.palaces(userId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.activity(userId) }),
    ]);
}

export function useCreateMemory(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async (input: MemoryValues & { locationId: string }) => {
      // user_id comes from the verified session; the database also checks the stop is theirs.
      const { error } = await supabase.from("memory_items").insert({
        user_id: userId,
        location_id: input.locationId,
        ...toColumns(input),
      });
      if (error) throw error;
    },
    onSettled: invalidate,
  });
}

export function useUpdateMemory(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async ({ id, ...values }: MemoryValues & { id: string }) => {
      const { data, error } = await supabase
        .from("memory_items")
        .update(toColumns(values))
        .eq("id", id)
        .eq("user_id", userId)
        .select("id");
      if (error) throw error;
      if (!data.length) throw new NotFoundError("Memory not found");
    },
    onSettled: invalidate,
  });
}

export function useDeleteMemory(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("memory_items")
        .delete()
        .eq("id", id)
        .eq("user_id", userId)
        .select("id");
      if (error) throw error;
      if (!data.length) throw new NotFoundError("Memory not found");
    },
    onSettled: invalidate,
  });
}
