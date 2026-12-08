-- Images for palace memories.
-- 1) A nullable column that holds the file path inside the storage bucket.
-- 2) A PRIVATE bucket "memory-images" (2 MB per file, JPEG/PNG/WebP only).
-- 3) Storage rules: each person can only see, add, replace and delete files inside their OWN
--    folder (the first path segment must be their user id).
ALTER TABLE public.memory_items
  ADD COLUMN image_path text NULL,
  ADD CONSTRAINT memory_items_image_path_length CHECK (image_path IS NULL OR char_length(image_path) <= 200);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('memory-images', 'memory-images', false, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
  SET public = false,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "memory images: read own" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'memory-images' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

CREATE POLICY "memory images: upload own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'memory-images' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

CREATE POLICY "memory images: update own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'memory-images' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text)
  WITH CHECK (bucket_id = 'memory-images' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

CREATE POLICY "memory images: delete own" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'memory-images' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
