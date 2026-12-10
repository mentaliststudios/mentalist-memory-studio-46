-- Allow a free-form "flashcards" collection (any question and answer, reviewed on a schedule).
-- Only widens the allowed list; existing rows and policies are untouched.
ALTER TABLE public.method_items DROP CONSTRAINT method_items_technique_valid;
ALTER TABLE public.method_items ADD CONSTRAINT method_items_technique_valid CHECK (technique_id IN (
  'mnemonics', 'acronyms', 'first-letter', 'chunking',
  'number-systems', 'visual-association', 'active-recall', 'flashcards'));
