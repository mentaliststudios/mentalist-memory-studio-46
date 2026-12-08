import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export const MEMORY_IMAGE_BUCKET = "memory-images";
/** Longest side after resizing. Keeps photos sharp on screen and well under the 2 MB limit. */
export const MEMORY_IMAGE_MAX_SIDE = 1280;
/** Largest file we even try to read (before resizing). */
export const MEMORY_IMAGE_MAX_SOURCE_BYTES = 12 * 1024 * 1024;
export const MEMORY_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const STORED_MAX_BYTES = 2 * 1024 * 1024;

export type ImageErrorCode = "type" | "large" | "read";

/** The UI maps the code to a message in the person's language. */
export class ImageError extends Error {
  constructor(readonly code: ImageErrorCode) {
    super(`Image problem: ${code}`);
  }
}

export function checkImageFile(file: File): void {
  if (!MEMORY_IMAGE_TYPES.includes(file.type)) throw new ImageError("type");
  if (file.size > MEMORY_IMAGE_MAX_SOURCE_BYTES) throw new ImageError("large");
}

/** Shrinks the picture to at most MEMORY_IMAGE_MAX_SIDE and re-encodes it as WebP. */
export async function prepareMemoryImage(file: File): Promise<Blob> {
  checkImageFile(file);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ImageError("read");
  }
  const scale = Math.min(1, MEMORY_IMAGE_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new ImageError("read");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.82),
  );
  if (!blob || blob.type !== "image/webp") throw new ImageError("read");
  if (blob.size > STORED_MAX_BYTES) throw new ImageError("large");
  return blob;
}

/** Stores the image inside the person's own folder and returns its path. */
export async function uploadMemoryImage(userId: string, blob: Blob): Promise<string> {
  const path = `${userId}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from(MEMORY_IMAGE_BUCKET)
    .upload(path, blob, { contentType: "image/webp", upsert: false });
  if (error) throw error;
  return path;
}

/** Best effort: a leftover file is harmless, so a failure here never blocks the person. */
export async function removeMemoryImages(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  try {
    await supabase.storage.from(MEMORY_IMAGE_BUCKET).remove(paths);
  } catch {
    // ignore
  }
}

/** Removes every image in the person's folder (used before deleting the account). */
export async function removeAllMyMemoryImages(userId: string): Promise<void> {
  try {
    const bucket = supabase.storage.from(MEMORY_IMAGE_BUCKET);
    for (let guard = 0; guard < 20; guard++) {
      const { data, error } = await bucket.list(userId, { limit: 100 });
      if (error || !data || data.length === 0) return;
      await bucket.remove(data.map((f) => `${userId}/${f.name}`));
      if (data.length < 100) return;
    }
  } catch {
    // ignore: the account is still deleted
  }
}

const URL_TTL_SECONDS = 60 * 60;

/** A temporary link to a private image. Refreshed before it expires. */
export function useMemoryImageUrl(path: string | null | undefined) {
  return useQuery({
    queryKey: ["memory-image", path],
    enabled: Boolean(path),
    staleTime: (URL_TTL_SECONDS - 600) * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from(MEMORY_IMAGE_BUCKET)
        .createSignedUrl(path as string, URL_TTL_SECONDS);
      if (error) throw error;
      return data.signedUrl;
    },
  });
}
