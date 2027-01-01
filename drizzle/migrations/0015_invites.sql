-- Invite friends. Each person has one invite code. A new account (first 7 days) can use ONE
-- code, once. The inviter's prize counts only people who then did at least one practice session
-- ("active"), so empty accounts do not pay out. The tables are closed: everything goes through
-- the functions below.
CREATE TABLE public.invite_codes (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT invite_codes_code_format CHECK (code ~ '^[0-9A-F]{8}$')
);

CREATE TABLE public.referrals (
  referred_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  referrer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT referrals_not_self CHECK (referrer_id <> referred_id)
);
CREATE INDEX referrals_referrer_idx ON public.referrals (referrer_id);

ALTER TABLE public.invite_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.invite_codes, public.referrals FROM anon, authenticated;

-- Profile photo: the path must sit inside the person's own storage folder.
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_avatar_path_own_folder
  CHECK (avatar_path IS NULL OR (char_length(avatar_path) <= 200 AND avatar_path LIKE id::text || '/%'));

-- My invite code (created the first time it is asked for).
CREATE FUNCTION public.my_invite_code() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := (SELECT auth.uid()); c text;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'not_signed_in'; END IF;
  SELECT code INTO c FROM public.invite_codes WHERE user_id = me;
  IF c IS NOT NULL THEN RETURN c; END IF;
  FOR i IN 1..8 LOOP
    c := upper(substr(md5(random()::text || clock_timestamp()::text || me::text), 1, 8));
    BEGIN
      INSERT INTO public.invite_codes (user_id, code) VALUES (me, c);
      RETURN c;
    EXCEPTION WHEN unique_violation THEN
      SELECT code INTO c FROM public.invite_codes WHERE user_id = me;
      IF c IS NOT NULL THEN RETURN c; END IF;
    END;
  END LOOP;
  RAISE EXCEPTION 'code_unavailable';
END $$;

-- Use someone's code. Answers: ok | invalid | self | already | late.
CREATE FUNCTION public.redeem_invite(p_code text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := (SELECT auth.uid()); ref uuid; born timestamptz;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'not_signed_in'; END IF;
  IF EXISTS (SELECT 1 FROM public.referrals WHERE referred_id = me) THEN RETURN 'already'; END IF;
  SELECT created_at INTO born FROM public.profiles WHERE id = me;
  IF born IS NULL OR born < now() - interval '7 days' THEN RETURN 'late'; END IF;
  SELECT user_id INTO ref FROM public.invite_codes WHERE code = upper(btrim(coalesce(p_code, '')));
  IF ref IS NULL THEN RETURN 'invalid'; END IF;
  IF ref = me THEN RETURN 'self'; END IF;
  INSERT INTO public.referrals (referred_id, referrer_id) VALUES (me, ref);
  RETURN 'ok';
END $$;

-- How many people I invited, and how many of them practiced at least once.
CREATE FUNCTION public.my_referral_stats() RETURNS TABLE (total integer, active integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT count(*)::int,
         count(*) FILTER (WHERE EXISTS (
           SELECT 1 FROM public.practice_sessions s WHERE s.user_id = r.referred_id))::int
  FROM public.referrals r
  WHERE r.referrer_id = (SELECT auth.uid())
$$;

REVOKE ALL ON FUNCTION public.my_invite_code(), public.redeem_invite(text), public.my_referral_stats()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_invite_code(), public.redeem_invite(text), public.my_referral_stats()
  TO authenticated;
