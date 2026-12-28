-- A signed-in user could call user_has_paid_plan / user_can_add_guest with
-- ANOTHER user's id and learn whether they have paid. Only allow the caller's
-- own id. auth.uid() IS NULL covers service_role and server-side use, so
-- existing server code and the guest-cap trigger keep working.
CREATE OR REPLACE FUNCTION public.user_has_paid_plan(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    (auth.uid() IS NULL OR auth.uid() = _user_id)
    AND (
      public.has_role(_user_id, 'admin')
      OR EXISTS (
        SELECT 1
        FROM public.event_purchases
        WHERE user_id = _user_id
          AND status = 'paid'
          AND environment = 'live'
          AND plan IN ('standard', 'premium')
      )
    );
$$;
REVOKE ALL ON FUNCTION public.user_has_paid_plan(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_has_paid_plan(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.user_can_add_guest(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    (auth.uid() IS NULL OR auth.uid() = _user_id)
    AND (
      public.user_has_paid_plan(_user_id)
      OR (SELECT count(*) FROM public.wedding_guests WHERE user_id = _user_id) < 20
    );
$$;
REVOKE ALL ON FUNCTION public.user_can_add_guest(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_can_add_guest(uuid) TO authenticated, service_role;
