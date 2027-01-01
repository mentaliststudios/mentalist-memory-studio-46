import { useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { queryKeys } from "./keys";
import {
  checkImageFile,
  ImageError,
  MEMORY_IMAGE_BUCKET,
  removeMemoryImages,
} from "./memoryImages";

/** Profile photos are small squares: sharp on screen, a few KB on disk. */
export const AVATAR_SIDE = 256;

/** Crops the middle square of the picture and re-encodes it as a 256 px WebP. */
export async function prepareAvatar(file: File): Promise<Blob> {
  checkImageFile(file);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ImageError("read");
  }
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIDE;
  canvas.height = AVATAR_SIDE;
  const context = canvas.getContext("2d");
  if (!context) throw new ImageError("read");
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    AVATAR_SIDE,
    AVATAR_SIDE,
  );
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85),
  );
  if (!blob || blob.type !== "image/webp") throw new ImageError("read");
  return blob;
}

/** Saves the photo in the person's own folder and points the profile at it. */
export function useSetAvatar(userId: string, currentPath: string | null | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const blob = await prepareAvatar(file);
      const path = `${userId}/avatar-${crypto.randomUUID()}.webp`;
      const up = await supabase.storage
        .from(MEMORY_IMAGE_BUCKET)
        .upload(path, blob, { contentType: "image/webp", upsert: false });
      if (up.error) throw up.error;
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_path: path })
        .eq("id", userId);
      if (error) {
        await removeMemoryImages([path]);
        throw error;
      }
      if (currentPath) await removeMemoryImages([currentPath]);
      return path;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.profile(userId) }),
  });
}

export function useRemoveAvatar(userId: string, currentPath: string | null | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_path: null })
        .eq("id", userId);
      if (error) throw error;
      if (currentPath) await removeMemoryImages([currentPath]);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.profile(userId) }),
  });
}
