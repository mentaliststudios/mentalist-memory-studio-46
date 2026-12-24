-- Record boards: the top 10 people for each record, among people who joined the ranking.
-- Read-only for signed-in users; only nicknames, titles, frames and the record value are returned.

CREATE FUNCTION public.record_values(p_kind text)
RETURNS TABLE (uid uuid, val bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF p_kind = 'flashcards' THEN
    RETURN QUERY SELECT m.user_id, count(*)::bigint FROM public.method_items m
      WHERE m.technique_id = 'flashcards' GROUP BY m.user_id;
  ELSIF p_kind = 'items' THEN
    RETURN QUERY SELECT m.user_id, count(*)::bigint FROM public.method_items m GROUP BY m.user_id;
  ELSIF p_kind = 'memories' THEN
    RETURN QUERY SELECT m.user_id, count(*)::bigint FROM public.memory_items m
      WHERE m.archived_at IS NULL GROUP BY m.user_id;
  ELSIF p_kind = 'palaces' THEN
    RETURN QUERY SELECT p.user_id, count(*)::bigint FROM public.memory_palaces p
      WHERE p.archived_at IS NULL GROUP BY p.user_id;
  ELSIF p_kind = 'reviews' THEN
    RETURN QUERY SELECT r.user_id, count(*)::bigint FROM public.review_events r GROUP BY r.user_id;
  ELSIF p_kind = 'sessions' THEN
    RETURN QUERY SELECT s.user_id, count(*)::bigint FROM public.practice_sessions s
      WHERE s.status = 'completed' GROUP BY s.user_id;
  ELSIF p_kind = 'minutes' THEN
    RETURN QUERY SELECT s.user_id, (sum(least(s.duration_seconds, 10800)) / 60)::bigint
      FROM public.practice_sessions s WHERE s.status = 'completed' GROUP BY s.user_id;
  ELSIF p_kind = 'perfect' THEN
    RETURN QUERY SELECT s.user_id, count(*)::bigint FROM public.practice_sessions s
      WHERE s.status = 'completed' AND s.total_items >= 5 AND s.correct_items = s.total_items
      GROUP BY s.user_id;
  ELSIF p_kind = 'fastest_perfect' THEN
    -- Lower is better; sessions shorter than 8 seconds or with fewer than 6 items do not count.
    RETURN QUERY SELECT s.user_id, min(s.duration_seconds)::bigint FROM public.practice_sessions s
      WHERE s.status = 'completed' AND s.total_items >= 6 AND s.correct_items = s.total_items
        AND s.duration_seconds >= 8
      GROUP BY s.user_id;
  ELSIF p_kind = 'longest_session' THEN
    RETURN QUERY SELECT s.user_id, (max(least(s.duration_seconds, 10800)) / 60)::bigint
      FROM public.practice_sessions s WHERE s.status = 'completed' GROUP BY s.user_id;
  ELSIF p_kind = 'sessions_in_day' THEN
    RETURN QUERY SELECT t.user_id, max(t.n)::bigint FROM (
        SELECT s.user_id, count(*) AS n FROM public.practice_sessions s
        WHERE s.status = 'completed' AND s.completed_at IS NOT NULL
        GROUP BY s.user_id, (s.completed_at AT TIME ZONE 'UTC')::date) t
      GROUP BY t.user_id;
  ELSIF p_kind = 'active_days' THEN
    RETURN QUERY SELECT s.user_id, count(DISTINCT (s.completed_at AT TIME ZONE 'UTC')::date)::bigint
      FROM public.practice_sessions s WHERE s.status = 'completed' AND s.completed_at IS NOT NULL
      GROUP BY s.user_id;
  ELSIF p_kind = 'best_streak' THEN
    RETURN QUERY SELECT g.user_id, max(g.run)::bigint FROM (
        SELECT d.user_id, count(*) AS run FROM (
          SELECT x.user_id, x.day,
                 x.day - (row_number() OVER (PARTITION BY x.user_id ORDER BY x.day))::int AS grp
          FROM (SELECT DISTINCT s.user_id, (s.completed_at AT TIME ZONE 'UTC')::date AS day
                FROM public.practice_sessions s
                WHERE s.status = 'completed' AND s.completed_at IS NOT NULL) x) d
        GROUP BY d.user_id, d.grp) g
      GROUP BY g.user_id;
  ELSIF p_kind = 'best_day' THEN
    RETURN QUERY SELECT d.user_id, max(d.score)::bigint FROM public.daily_scores d GROUP BY d.user_id;
  ELSIF p_kind = 'total_points' THEN
    RETURN QUERY SELECT d.user_id, sum(d.score)::bigint FROM public.daily_scores d GROUP BY d.user_id;
  ELSE
    RAISE EXCEPTION 'unknown_record';
  END IF;
END $$;

CREATE FUNCTION public.record_board(p_kind text)
RETURNS TABLE (pos bigint, uid uuid, nickname text, title text, frame text, val bigint, is_me boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
#variable_conflict use_column
DECLARE me uuid := (SELECT auth.uid());
        lowest_wins boolean := (p_kind = 'fastest_perfect');
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'not_signed_in'; END IF;
  RETURN QUERY
  WITH ranked AS (
    SELECT v.uid, v.val,
           rank() OVER (ORDER BY CASE WHEN lowest_wins THEN v.val END ASC,
                                 CASE WHEN NOT lowest_wins THEN v.val END DESC) AS pos
    FROM public.record_values(p_kind) v
    JOIN public.leaderboard_profiles lp ON lp.user_id = v.uid
    WHERE v.val > 0)
  SELECT r.pos, r.uid, lp.nickname, lp.title, lp.frame, r.val, (r.uid = me)
  FROM ranked r JOIN public.leaderboard_profiles lp ON lp.user_id = r.uid
  WHERE r.pos <= 10 OR r.uid = me
  ORDER BY r.pos, lp.nickname;
END $$;

REVOKE ALL ON FUNCTION public.record_values(text), public.record_board(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_board(text) TO authenticated;
