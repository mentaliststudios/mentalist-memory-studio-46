-- Public profile (title, frame, short bio) and clubs.
-- Only people who joined the ranking have a public profile, and only signed-in users can see it.
-- Event titles (rare, unique) can only be equipped by people the service role granted them to.

ALTER TABLE public.leaderboard_profiles
  ADD COLUMN title text NOT NULL DEFAULT 'newcomer',
  ADD COLUMN frame text NOT NULL DEFAULT 'none',
  ADD COLUMN bio text NOT NULL DEFAULT '',
  ADD CONSTRAINT leaderboard_title_valid CHECK (title ~ '^[a-z]{1,20}$'),
  ADD CONSTRAINT leaderboard_frame_valid CHECK (frame ~ '^[a-z0-9]{1,12}$'),
  ADD CONSTRAINT leaderboard_bio_valid CHECK (char_length(bio) <= 80);

-- Titles that are given out in events. Only the service role can add rows to these two tables.
CREATE TABLE public.event_titles (title text PRIMARY KEY CHECK (title ~ '^[a-z]{1,20}$'));
CREATE TABLE public.granted_titles (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL REFERENCES public.event_titles(title),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, title)
);
INSERT INTO public.event_titles (title) VALUES ('founder'), ('pioneer');

ALTER TABLE public.event_titles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.granted_titles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.event_titles, public.granted_titles FROM anon, authenticated;
GRANT SELECT ON public.event_titles, public.granted_titles TO authenticated;
GRANT ALL ON public.event_titles, public.granted_titles TO service_role;
CREATE POLICY "Signed-in users can read event titles" ON public.event_titles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "People see their own granted titles" ON public.granted_titles
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE FUNCTION public.guard_event_title() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.event_titles e WHERE e.title = NEW.title)
     AND NOT EXISTS (SELECT 1 FROM public.granted_titles g
                     WHERE g.user_id = NEW.user_id AND g.title = NEW.title) THEN
    RAISE EXCEPTION 'event title not granted' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_event_title() FROM PUBLIC;
CREATE TRIGGER leaderboard_guard_event_title
  BEFORE INSERT OR UPDATE OF title ON public.leaderboard_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_event_title();

-- Clubs: up to 30 people, one club per person, joined with a 6-letter code.
CREATE TABLE public.clubs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL,
  owner_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT clubs_name_valid CHECK (
    char_length(name) BETWEEN 3 AND 24 AND name ~ '^[A-Za-z0-9 _.-]+$')
);
CREATE UNIQUE INDEX clubs_name_unique ON public.clubs (lower(name));
CREATE UNIQUE INDEX clubs_code_unique ON public.clubs (code);

CREATE TABLE public.club_members (
  club_id uuid NOT NULL REFERENCES public.clubs(id) ON DELETE CASCADE,
  user_id uuid PRIMARY KEY REFERENCES public.leaderboard_profiles(user_id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX club_members_club_idx ON public.club_members (club_id, joined_at);

CREATE FUNCTION public.my_club_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT club_id FROM public.club_members WHERE user_id = (SELECT auth.uid())
$$;
CREATE FUNCTION public.owns_club(p_club uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.clubs WHERE id = p_club AND owner_id = (SELECT auth.uid()))
$$;
REVOKE ALL ON FUNCTION public.my_club_id(), public.owns_club(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_club_id(), public.owns_club(uuid) TO authenticated;

CREATE FUNCTION public.club_capacity() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (SELECT count(*) FROM public.club_members WHERE club_id = NEW.club_id) >= 30 THEN
    RAISE EXCEPTION 'club_full' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.club_capacity() FROM PUBLIC;
CREATE TRIGGER club_members_capacity BEFORE INSERT ON public.club_members
  FOR EACH ROW EXECUTE FUNCTION public.club_capacity();

-- When someone leaves: the club goes away with its last member, and the oldest member inherits it
-- when the owner leaves.
CREATE FUNCTION public.club_after_leave() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE next_owner uuid;
BEGIN
  SELECT user_id INTO next_owner FROM public.club_members
    WHERE club_id = OLD.club_id ORDER BY joined_at, user_id LIMIT 1;
  IF next_owner IS NULL THEN
    DELETE FROM public.clubs WHERE id = OLD.club_id;
  ELSE
    UPDATE public.clubs SET owner_id = next_owner
      WHERE id = OLD.club_id AND owner_id = OLD.user_id;
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.club_after_leave() FROM PUBLIC;
CREATE TRIGGER club_members_after_leave AFTER DELETE ON public.club_members
  FOR EACH ROW EXECUTE FUNCTION public.club_after_leave();

ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.club_members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.clubs, public.club_members FROM anon, authenticated;
GRANT SELECT ON public.clubs TO authenticated;
GRANT SELECT, DELETE ON public.club_members TO authenticated;
GRANT ALL ON public.clubs, public.club_members TO service_role;

CREATE POLICY "Members see their club" ON public.clubs
  FOR SELECT TO authenticated USING (id = public.my_club_id());
CREATE POLICY "Members see their club mates" ON public.club_members
  FOR SELECT TO authenticated USING (club_id = public.my_club_id());
CREATE POLICY "Leave a club, or the owner removes someone" ON public.club_members
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.owns_club(club_id));

CREATE FUNCTION public.create_club(p_name text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := (SELECT auth.uid()); cid uuid; tries int := 0;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'not_signed_in'; END IF;
  IF public.my_club_id() IS NOT NULL THEN RAISE EXCEPTION 'already_in_club'; END IF;
  LOOP
    BEGIN
      INSERT INTO public.clubs (name, code, owner_id)
      VALUES (btrim(p_name), upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)), me)
      RETURNING id INTO cid;
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      tries := tries + 1;
      -- A taken name never succeeds on retry; only a code clash does.
      IF tries >= 5 OR EXISTS (SELECT 1 FROM public.clubs WHERE lower(name) = lower(btrim(p_name))) THEN
        RAISE EXCEPTION 'club_name_taken';
      END IF;
    END;
  END LOOP;
  INSERT INTO public.club_members (club_id, user_id) VALUES (cid, me);
  RETURN cid;
END $$;

CREATE FUNCTION public.join_club(p_code text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := (SELECT auth.uid()); cid uuid;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'not_signed_in'; END IF;
  IF public.my_club_id() IS NOT NULL THEN RAISE EXCEPTION 'already_in_club'; END IF;
  SELECT id INTO cid FROM public.clubs WHERE code = upper(btrim(p_code));
  IF cid IS NULL THEN RAISE EXCEPTION 'club_not_found'; END IF;
  INSERT INTO public.club_members (club_id, user_id) VALUES (cid, me);
  RETURN cid;
END $$;

-- Points of each member of my club between two days.
CREATE FUNCTION public.club_week(p_from date, p_to date)
RETURNS TABLE (user_id uuid, nickname text, title text, frame text, total bigint, is_owner boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.user_id, p.nickname, p.title, p.frame,
         COALESCE(SUM(s.score) FILTER (WHERE s.day BETWEEN p_from AND p_to), 0)::bigint,
         (c.owner_id = m.user_id)
  FROM public.club_members m
  JOIN public.clubs c ON c.id = m.club_id
  JOIN public.leaderboard_profiles p ON p.user_id = m.user_id
  LEFT JOIN public.daily_scores s ON s.user_id = m.user_id
  WHERE m.club_id = public.my_club_id()
  GROUP BY m.user_id, p.nickname, p.title, p.frame, c.owner_id
  ORDER BY 5 DESC, p.nickname
$$;

-- Club ranking: names, member counts and totals only.
CREATE FUNCTION public.club_board(p_from date, p_to date)
RETURNS TABLE (club_id uuid, name text, members bigint, total bigint, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id, c.name, count(DISTINCT m.user_id),
         COALESCE(SUM(s.score) FILTER (WHERE s.day BETWEEN p_from AND p_to), 0)::bigint,
         COALESCE(c.id = public.my_club_id(), false)
  FROM public.clubs c
  JOIN public.club_members m ON m.club_id = c.id
  LEFT JOIN public.daily_scores s ON s.user_id = m.user_id
  GROUP BY c.id, c.name
  ORDER BY 4 DESC, c.name
  LIMIT 20
$$;

-- Find people by the start of their nickname (case-insensitive; "_" and "%" are literal).
CREATE FUNCTION public.search_profiles(p_query text, p_limit integer DEFAULT 8)
RETURNS TABLE (user_id uuid, nickname text, title text, frame text)
LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT p.user_id, p.nickname, p.title, p.frame
  FROM public.leaderboard_profiles p
  WHERE char_length(btrim(p_query)) >= 2
    AND lower(p.nickname) LIKE replace(replace(replace(lower(btrim(p_query)), '\', '\\'), '%', '\%'), '_', '\_') || '%'
  ORDER BY p.nickname
  LIMIT LEAST(GREATEST(p_limit, 1), 10)
$$;

CREATE FUNCTION public.public_profile(p_user_id uuid)
RETURNS TABLE (user_id uuid, nickname text, title text, frame text, bio text, joined date,
               total bigint, active_days bigint, best_day integer, club_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.user_id, p.nickname, p.title, p.frame, p.bio, p.created_at::date,
         COALESCE((SELECT SUM(score) FROM public.daily_scores s WHERE s.user_id = p.user_id), 0)::bigint,
         (SELECT count(*) FROM public.daily_scores s WHERE s.user_id = p.user_id AND s.score > 0),
         COALESCE((SELECT MAX(score) FROM public.daily_scores s WHERE s.user_id = p.user_id), 0),
         (SELECT c.name FROM public.club_members m JOIN public.clubs c ON c.id = m.club_id
           WHERE m.user_id = p.user_id)
  FROM public.leaderboard_profiles p
  WHERE p.user_id = p_user_id AND (SELECT auth.uid()) IS NOT NULL
$$;

REVOKE ALL ON FUNCTION public.create_club(text), public.join_club(text),
  public.club_week(date, date), public.club_board(date, date),
  public.search_profiles(text, integer), public.public_profile(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_club(text), public.join_club(text),
  public.club_week(date, date), public.club_board(date, date),
  public.search_profiles(text, integer), public.public_profile(uuid) TO authenticated;
