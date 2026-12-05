-- Personal collections for the memory methods (mnemonics, acronyms, first-letter sentences,
-- chunking, number systems, visual association, active recall). Additive: one new table.
CREATE TABLE public.method_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  technique_id text NOT NULL,
  prompt text NOT NULL,
  answer text NOT NULL,
  notes text NULL,
  -- Spaced review state (same fields and meaning as review_schedule).
  due_at timestamptz NOT NULL DEFAULT now(),
  interval_days numeric NOT NULL DEFAULT 0,
  ease_factor numeric NOT NULL DEFAULT 2.5,
  repetitions integer NOT NULL DEFAULT 0,
  lapses integer NOT NULL DEFAULT 0,
  last_reviewed_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT method_items_technique_valid CHECK (technique_id IN (
    'mnemonics', 'acronyms', 'first-letter', 'chunking',
    'number-systems', 'visual-association', 'active-recall')),
  CONSTRAINT method_items_prompt_valid CHECK (prompt ~ '\S' AND char_length(prompt) <= 300),
  CONSTRAINT method_items_answer_valid CHECK (answer ~ '\S' AND char_length(answer) <= 300),
  CONSTRAINT method_items_notes_length CHECK (notes IS NULL OR char_length(notes) <= 300),
  CONSTRAINT method_items_interval_valid CHECK (interval_days >= 0 AND interval_days <> 'NaN'::numeric),
  CONSTRAINT method_items_ease_valid CHECK (ease_factor > 0 AND ease_factor <> 'NaN'::numeric),
  CONSTRAINT method_items_repetitions_nonneg CHECK (repetitions >= 0),
  CONSTRAINT method_items_lapses_nonneg CHECK (lapses >= 0)
);
CREATE INDEX method_items_user_technique_idx ON public.method_items (user_id, technique_id, due_at);

CREATE TRIGGER method_items_set_updated_at BEFORE UPDATE ON public.method_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.method_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.method_items FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.method_items TO authenticated;
GRANT ALL ON public.method_items TO service_role;

CREATE POLICY "Users can view their own rows" ON public.method_items
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert their own rows" ON public.method_items
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update their own rows" ON public.method_items
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete their own rows" ON public.method_items
  FOR DELETE TO authenticated USING (user_id = auth.uid());
