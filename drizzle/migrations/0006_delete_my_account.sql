-- Lets a signed-in user delete their own account. Everything they own is removed by the existing
-- ON DELETE CASCADE chain: auth.users -> profiles -> palaces, rooms, locations, memories,
-- method items, review schedule/events and practice sessions. No table or column changes.
CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not signed in' USING ERRCODE = '28000';
  END IF;
  DELETE FROM auth.users WHERE id = uid;
END;
$$;

-- Only signed-in users may call it, and it only ever acts on the caller's own account.
REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;
