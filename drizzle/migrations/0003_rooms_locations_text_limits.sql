-- Server-side text limits for rooms, stops and memories.
-- The app validates lengths in the browser, but only the database can enforce them for every client.
-- Safe to run once on a database whose tables are still empty or hold shorter values.

ALTER TABLE public.palace_rooms
  ADD CONSTRAINT palace_rooms_name_length CHECK (char_length(name) <= 80),
  ADD CONSTRAINT palace_rooms_type_length CHECK (char_length(room_type) <= 40);

ALTER TABLE public.palace_locations
  ADD CONSTRAINT palace_locations_name_length CHECK (char_length(name) <= 80),
  ADD CONSTRAINT palace_locations_description_length
    CHECK (description IS NULL OR char_length(description) <= 300);

ALTER TABLE public.memory_items
  ADD CONSTRAINT memory_items_title_length CHECK (char_length(title) <= 120),
  ADD CONSTRAINT memory_items_source_text_length
    CHECK (source_text IS NULL OR char_length(source_text) <= 5000),
  ADD CONSTRAINT memory_items_recall_prompt_length
    CHECK (recall_prompt IS NULL OR char_length(recall_prompt) <= 500),
  ADD CONSTRAINT memory_items_recall_answer_length
    CHECK (recall_answer IS NULL OR char_length(recall_answer) <= 500),
  ADD CONSTRAINT memory_items_mnemonic_length
    CHECK (mnemonic IS NULL OR char_length(mnemonic) <= 1000),
  ADD CONSTRAINT memory_items_visual_association_length
    CHECK (visual_association IS NULL OR char_length(visual_association) <= 1000);
