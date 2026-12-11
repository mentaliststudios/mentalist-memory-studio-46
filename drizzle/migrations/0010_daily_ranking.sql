-- Optional daily ranking. People opt in with a public nickname (not their account name or email);
-- only the nickname and the day's points are visible to other signed-in users.
CREATE TABLE public.leaderboard_profiles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  nickname text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT leaderboard_nickname_valid CHECK (
    char_length(nickname) BETWEEN 3 AND 20 AND nickname ~ '^[A-Za-z0-9_.-]+$')
);
CREATE UNIQUE INDEX leaderboard_nickname_unique ON public.leaderboard_profiles (lower(nickname));

CREATE TABLE public.daily_scores (
  user_id uuid NOT NULL REFERENCES public.leaderboard_profiles(user_id) ON DELETE CASCADE,
  day date NOT NULL,
  score integer NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day),
  CONSTRAINT daily_scores_range CHECK (score BETWEEN 0 AND 300)
);
CREATE INDEX daily_scores_day_score_idx ON public.daily_scores (day, score DESC);

CREATE TRIGGER daily_scores_set_updated_at BEFORE UPDATE ON public.daily_scores
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.leaderboard_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_scores ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.leaderboard_profiles, public.daily_scores FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.leaderboard_profiles, public.daily_scores TO authenticated;
GRANT ALL ON public.leaderboard_profiles, public.daily_scores TO service_role;

-- Any signed-in user can read the ranking; people can only change their own rows.
CREATE POLICY "Signed-in users can view the ranking" ON public.leaderboard_profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can join with their own id" ON public.leaderboard_profiles
  FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Users can change their own nickname" ON public.leaderboard_profiles
  FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Users can leave the ranking" ON public.leaderboard_profiles
  FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Signed-in users can view scores" ON public.daily_scores
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can add their own scores" ON public.daily_scores
  FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Users can update their own scores" ON public.daily_scores
  FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Users can delete their own scores" ON public.daily_scores
  FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));
