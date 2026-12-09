import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { prepareMemoryImage, removeMemoryImages, uploadMemoryImage } from "./memoryImages";
import { NotFoundError } from "./errors";
import { queryKeys } from "./keys";
import { MEMORY_COLUMNS, toStopMemories, type MemoryRow, type StopMemory } from "./memories";
import type { LocationValues, RoomValues } from "./validation";

const DETAIL_COLUMNS =
  "id, name, description, template_key, created_at, " +
  "palace_rooms(id, name, room_type, sort_order, created_at, " +
  `palace_locations(id, name, description, image_path, sort_order, created_at, memory_items(${MEMORY_COLUMNS})))`;

export interface PalaceLocation {
  id: string;
  name: string;
  description: string | null;
  /** Path of the stop's photo in the private storage bucket, if it has one. */
  imagePath: string | null;
  sortOrder: number;
  memories: StopMemory[];
}

export interface PalaceRoom {
  id: string;
  name: string;
  roomType: string;
  sortOrder: number;
  locations: PalaceLocation[];
}

export interface PalaceDetail {
  id: string;
  name: string;
  description: string | null;
  templateKey: string | null;
  rooms: PalaceRoom[];
}

interface LocationRow {
  id: string;
  name: string;
  description: string | null;
  image_path: string | null;
  sort_order: number;
  created_at: string;
  memory_items: MemoryRow[] | null;
}

interface RoomRow {
  id: string;
  name: string;
  room_type: string;
  sort_order: number;
  created_at: string;
  palace_locations: LocationRow[] | null;
}

interface DetailRow {
  id: string;
  name: string;
  description: string | null;
  template_key: string | null;
  palace_rooms: RoomRow[] | null;
}

type Sortable = { sort_order: number; created_at: string };
const bySortThenCreated = (a: Sortable, b: Sortable) =>
  a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at);

function toDetail(row: DetailRow): PalaceDetail {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    templateKey: row.template_key,
    rooms: [...(row.palace_rooms ?? [])].sort(bySortThenCreated).map((room) => ({
      id: room.id,
      name: room.name,
      roomType: room.room_type,
      sortOrder: room.sort_order,
      locations: [...(room.palace_locations ?? [])].sort(bySortThenCreated).map((stop) => ({
        id: stop.id,
        name: stop.name,
        description: stop.description,
        imagePath: stop.image_path,
        sortOrder: stop.sort_order,
        memories: toStopMemories(stop.memory_items),
      })),
    })),
  };
}

/** The sort_order a new item needs to land after the existing ones. */
export function nextSortOrder(items: { sortOrder: number }[]): number {
  return items.length ? Math.max(...items.map((item) => item.sortOrder)) + 1 : 0;
}

/** One of the signed-in user's palaces with its rooms and stops; null when it doesn't exist. */
export const palaceDetailQuery = (userId: string, palaceId: string) =>
  queryOptions({
    queryKey: queryKeys.palace(userId, palaceId),
    queryFn: async (): Promise<PalaceDetail | null> => {
      const { data, error } = await supabase
        .from("memory_palaces")
        .select(DETAIL_COLUMNS)
        .eq("id", palaceId)
        .eq("user_id", userId)
        .is("archived_at", null)
        .maybeSingle();
      if (error) throw error;
      return data ? toDetail(data as unknown as DetailRow) : null;
    },
  });

function useInvalidatePalace(userId: string, palaceId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.palace(userId, palaceId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.palaces(userId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.activity(userId) }),
    ]);
}

export function useCreateRoom(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async (input: RoomValues & { sortOrder: number }) => {
      // user_id comes from the verified session; the database also checks the palace is theirs.
      const { error } = await supabase.from("palace_rooms").insert({
        user_id: userId,
        palace_id: palaceId,
        name: input.name,
        room_type: input.roomType,
        sort_order: input.sortOrder,
      });
      if (error) throw error;
    },
    onSettled: invalidate,
  });
}

export function useUpdateRoom(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async ({ id, ...values }: RoomValues & { id: string }) => {
      const { data, error } = await supabase
        .from("palace_rooms")
        .update({ name: values.name, room_type: values.roomType })
        .eq("id", id)
        .eq("user_id", userId)
        .select("id");
      if (error) throw error;
      if (!data.length) throw new NotFoundError("Room not found");
    },
    onSettled: invalidate,
  });
}

/** Deletes a room with its stops. Fails while memories are still attached to one of them. */
export function useDeleteRoom(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("palace_rooms")
        .delete()
        .eq("id", id)
        .eq("user_id", userId)
        .select("id");
      if (error) throw error;
      if (!data.length) throw new NotFoundError("Room not found");
    },
    onSettled: invalidate,
  });
}

export function useCreateLocation(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async (
      input: LocationValues & { roomId: string; sortOrder: number; image?: File | null },
    ) => {
      const imagePath = input.image
        ? await uploadMemoryImage(userId, await prepareMemoryImage(input.image))
        : null;
      const { error } = await supabase.from("palace_locations").insert({
        user_id: userId,
        room_id: input.roomId,
        name: input.name,
        description: input.description || null,
        image_path: imagePath,
        sort_order: input.sortOrder,
      });
      if (error) {
        if (imagePath) await removeMemoryImages([imagePath]);
        throw error;
      }
    },
    onSettled: invalidate,
  });
}

export function useUpdateLocation(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async ({
      id,
      image,
      oldImagePath,
      removeImage,
      ...values
    }: LocationValues & {
      id: string;
      /** A newly chosen photo replaces the old one. */
      image?: File | null;
      oldImagePath?: string | null;
      removeImage?: boolean;
    }) => {
      const newPath = image
        ? await uploadMemoryImage(userId, await prepareMemoryImage(image))
        : null;
      const columns: { name: string; description: string | null; image_path?: string | null } = {
        name: values.name,
        description: values.description || null,
      };
      if (newPath) columns.image_path = newPath;
      else if (removeImage) columns.image_path = null;
      const { data, error } = await supabase
        .from("palace_locations")
        .update(columns)
        .eq("id", id)
        .eq("user_id", userId)
        .select("id");
      if (error || !data.length) {
        if (newPath) await removeMemoryImages([newPath]);
        if (error) throw error;
        throw new NotFoundError("Stop not found");
      }
      if (oldImagePath && (newPath || removeImage)) await removeMemoryImages([oldImagePath]);
    },
    onSettled: invalidate,
  });
}

/** Saves a new walking order: every stop gets the position it now has in `orderedIds`. */
export function useReorderLocations(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async (orderedIds: string[]) => {
      const results = await Promise.all(
        orderedIds.map((id, position) =>
          supabase
            .from("palace_locations")
            .update({ sort_order: position })
            .eq("id", id)
            .eq("user_id", userId),
        ),
      );
      const failed = results.find((result) => result.error);
      if (failed?.error) throw failed.error;
    },
    onSettled: invalidate,
  });
}

/** Deletes a stop. Fails while a memory is still attached to it. */
export function useDeleteLocation(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async ({ id, imagePath }: { id: string; imagePath?: string | null }) => {
      const { data, error } = await supabase
        .from("palace_locations")
        .delete()
        .eq("id", id)
        .eq("user_id", userId)
        .select("id");
      if (error) throw error;
      if (!data.length) throw new NotFoundError("Stop not found");
      if (imagePath) await removeMemoryImages([imagePath]);
    },
    onSettled: invalidate,
  });
}

/** Creates a room together with a ready-made route of stops. Rolls the room back if the stops fail. */
export function useCreateStarterRoom(userId: string, palaceId: string) {
  const invalidate = useInvalidatePalace(userId, palaceId);
  return useMutation({
    mutationFn: async (input: {
      name: string;
      roomType: string;
      stops: string[];
      sortOrder: number;
    }) => {
      const { data: room, error } = await supabase
        .from("palace_rooms")
        .insert({
          user_id: userId,
          palace_id: palaceId,
          name: input.name,
          room_type: input.roomType,
          sort_order: input.sortOrder,
        })
        .select("id")
        .single();
      if (error) throw error;

      const { error: stopsError } = await supabase.from("palace_locations").insert(
        input.stops.map((name, index) => ({
          user_id: userId,
          room_id: room.id,
          name,
          sort_order: index,
        })),
      );
      if (stopsError) {
        await supabase.from("palace_rooms").delete().eq("id", room.id).eq("user_id", userId);
        throw stopsError;
      }
    },
    onSettled: invalidate,
  });
}
