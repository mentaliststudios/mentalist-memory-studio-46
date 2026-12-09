-- A photo for each stop (landmark) of a Memory Palace. Uses the private "memory-images" bucket
-- created in 0007 and its per-user folder rules, so no new storage policy is needed.
ALTER TABLE public.palace_locations
  ADD COLUMN image_path text NULL,
  ADD CONSTRAINT palace_locations_image_path_length CHECK (image_path IS NULL OR char_length(image_path) <= 200);
