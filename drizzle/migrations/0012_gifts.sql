-- Gifts between friends: a cheer (free message), a coin gift or a chest.
-- A gift can only be sent to an accepted friend, at most 10 a day, and only the person who
-- receives it can mark it as opened. Leaving the ranking removes the gifts with the person.
CREATE TABLE public.gifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.leaderboard_profiles(user_id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES public.leaderboard_profiles(user_id) ON DELETE CASCADE,
  kind text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  claimed_at timestamptz,
  CONSTRAINT gifts_not_self CHECK (sender_id <> receiver_id),
  CONSTRAINT gifts_kind_valid CHECK (kind IN ('cheer', 'coins', 'chest'))
);
CREATE INDEX gifts_receiver_idx ON public.gifts (receiver_id, created_at DESC);
CREATE INDEX gifts_sender_idx ON public.gifts (sender_id, created_at DESC);

ALTER TABLE public.gifts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.gifts FROM anon;
GRANT SELECT, INSERT ON public.gifts TO authenticated;
-- The only thing that can change on a gift is when it was opened.
GRANT UPDATE (claimed_at) ON public.gifts TO authenticated;
GRANT ALL ON public.gifts TO service_role;

CREATE POLICY "People see gifts they sent or received" ON public.gifts
  FOR SELECT TO authenticated
  USING (sender_id = (SELECT auth.uid()) OR receiver_id = (SELECT auth.uid()));

-- How many gifts a person sent in the last day. It runs with the owner's rights so the daily limit
-- can be checked inside the insert policy without the policy reading its own table.
CREATE FUNCTION public.gifts_sent_last_day(p_sender uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::integer FROM public.gifts
  WHERE sender_id = p_sender AND created_at > now() - interval '1 day'
$$;
REVOKE ALL ON FUNCTION public.gifts_sent_last_day(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.gifts_sent_last_day(uuid) TO authenticated;

CREATE POLICY "Send gifts to accepted friends, up to 10 a day" ON public.gifts
  FOR INSERT TO authenticated
  WITH CHECK (
    sender_id = (SELECT auth.uid())
    AND claimed_at IS NULL
    AND EXISTS (
      SELECT 1 FROM public.friendships f
      WHERE f.status = 'accepted'
        AND ((f.requester_id = sender_id AND f.addressee_id = receiver_id)
          OR (f.requester_id = receiver_id AND f.addressee_id = sender_id))
    )
    AND public.gifts_sent_last_day(sender_id) < 10
  );

CREATE POLICY "Only the receiver opens a gift, once" ON public.gifts
  FOR UPDATE TO authenticated
  USING (receiver_id = (SELECT auth.uid()) AND claimed_at IS NULL)
  WITH CHECK (receiver_id = (SELECT auth.uid()) AND claimed_at IS NOT NULL);
