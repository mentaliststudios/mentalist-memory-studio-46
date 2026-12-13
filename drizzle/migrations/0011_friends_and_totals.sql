-- Friends for the ranking, and server-side totals so the week / 30 days / all-time boards
-- are exact however many people play.
-- A friendship is a request (pending) that the other person accepts. Both people must have joined
-- the ranking, so only public nicknames are ever involved. Leaving the ranking removes the friendships.
CREATE TABLE public.friendships (
  requester_id uuid NOT NULL REFERENCES public.leaderboard_profiles(user_id) ON DELETE CASCADE,
  addressee_id uuid NOT NULL REFERENCES public.leaderboard_profiles(user_id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (requester_id, addressee_id),
  CONSTRAINT friendships_not_self CHECK (requester_id <> addressee_id),
  CONSTRAINT friendships_status_valid CHECK (status IN ('pending', 'accepted'))
);
-- One friendship per pair, whoever asked first.
CREATE UNIQUE INDEX friendships_pair_unique
  ON public.friendships (LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id));
CREATE INDEX friendships_addressee_idx ON public.friendships (addressee_id);

ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.friendships FROM anon;
GRANT SELECT, INSERT, DELETE ON public.friendships TO authenticated;
-- The only thing that can change on a friendship is its status (pending -> accepted).
GRANT UPDATE (status) ON public.friendships TO authenticated;
GRANT ALL ON public.friendships TO service_role;

CREATE POLICY "People see their own friendships" ON public.friendships
  FOR SELECT TO authenticated
  USING (requester_id = (SELECT auth.uid()) OR addressee_id = (SELECT auth.uid()));
CREATE POLICY "People can send friend requests as themselves" ON public.friendships
  FOR INSERT TO authenticated
  WITH CHECK (requester_id = (SELECT auth.uid()) AND status = 'pending');
CREATE POLICY "Only the invited person can accept" ON public.friendships
  FOR UPDATE TO authenticated
  USING (addressee_id = (SELECT auth.uid()))
  WITH CHECK (addressee_id = (SELECT auth.uid()) AND status = 'accepted');
CREATE POLICY "Either person can cancel, decline or remove" ON public.friendships
  FOR DELETE TO authenticated
  USING (requester_id = (SELECT auth.uid()) OR addressee_id = (SELECT auth.uid()));

-- Totals of the daily points between two days, highest first. Pass p_user_ids to limit it to some
-- people (for the friends board); leave it null for everyone. Runs with the caller's rights.
CREATE FUNCTION public.ranking_totals(
  p_from date,
  p_to date,
  p_user_ids uuid[] DEFAULT NULL,
  p_limit integer DEFAULT 100
)
RETURNS TABLE (user_id uuid, nickname text, total bigint)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT s.user_id, p.nickname, SUM(s.score)::bigint AS total
  FROM public.daily_scores s
  JOIN public.leaderboard_profiles p ON p.user_id = s.user_id
  WHERE s.day BETWEEN p_from AND p_to
    AND (p_user_ids IS NULL OR s.user_id = ANY (p_user_ids))
  GROUP BY s.user_id, p.nickname
  ORDER BY total DESC, p.nickname
  LIMIT LEAST(GREATEST(p_limit, 1), 100);
$$;
REVOKE ALL ON FUNCTION public.ranking_totals(date, date, uuid[], integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ranking_totals(date, date, uuid[], integer) TO authenticated;
