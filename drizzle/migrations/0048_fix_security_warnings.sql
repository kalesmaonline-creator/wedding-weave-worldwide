CREATE OR REPLACE FUNCTION public.user_has_paid_plan(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.has_role(_user_id, 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.event_purchases
      WHERE user_id = _user_id
        AND status = 'paid'
        AND environment = 'live'
        AND plan IN ('standard', 'premium')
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
    public.user_has_paid_plan(_user_id)
    OR (SELECT count(*) FROM public.wedding_guests WHERE user_id = _user_id) < 20;
$$;
REVOKE ALL ON FUNCTION public.user_can_add_guest(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_can_add_guest(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.check_wedding_guest_cap()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.user_can_add_guest(NEW.user_id) THEN
    RAISE EXCEPTION 'GUEST_LIMIT_REACHED';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.check_wedding_guest_cap() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enforce_wedding_guest_cap ON public.wedding_guests;
CREATE TRIGGER enforce_wedding_guest_cap
  BEFORE INSERT ON public.wedding_guests
  FOR EACH ROW
  EXECUTE FUNCTION public.check_wedding_guest_cap();

DROP POLICY IF EXISTS "Couples manage own guests" ON public.wedding_guests;
DROP POLICY IF EXISTS "Couples read own guests" ON public.wedding_guests;
DROP POLICY IF EXISTS "Couples insert own guests within plan" ON public.wedding_guests;
DROP POLICY IF EXISTS "Couples update own guests" ON public.wedding_guests;
DROP POLICY IF EXISTS "Couples delete own guests" ON public.wedding_guests;

CREATE POLICY "Couples read own guests" ON public.wedding_guests
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Couples insert own guests within plan" ON public.wedding_guests
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.user_can_add_guest(auth.uid()));

CREATE POLICY "Couples update own guests" ON public.wedding_guests
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Couples delete own guests" ON public.wedding_guests
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Couples create own requests" ON public.quote_requests;
CREATE POLICY "Couples create own requests" ON public.quote_requests
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'sent'
    AND reply IS NULL
    AND public.user_has_paid_plan(auth.uid())
  );

CREATE OR REPLACE FUNCTION public.redeem_creator_vip(_user_id uuid, _code text, _feedback text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  row_c public.creator_vip_codes%ROWTYPE;
  res jsonb;
  owner uuid;
  partner_status text;
BEGIN
  IF length(trim(coalesce(_feedback,''))) < 20 THEN RAISE EXCEPTION 'feedback_required'; END IF;
  SELECT * INTO row_c FROM public.creator_vip_codes WHERE code=upper(trim(_code)) FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'invalid_promo_code'; END IF;
  IF row_c.redeemed_at IS NOT NULL THEN RAISE EXCEPTION 'code_used'; END IF;
  SELECT user_id, status INTO owner, partner_status FROM public.partners WHERE id=row_c.partner_id;
  IF partner_status IS DISTINCT FROM 'approved' THEN RAISE EXCEPTION 'invalid_promo_code'; END IF;
  IF owner = _user_id THEN RAISE EXCEPTION 'own_code'; END IF;
  IF EXISTS (SELECT 1 FROM public.promo_redemptions WHERE code='VIP30' AND user_id=_user_id) THEN RAISE EXCEPTION 'already_vip'; END IF;
  PERFORM set_config('kalesma.vip_creator', '1', true);
  res := public.redeem_vip30(_user_id);
  PERFORM set_config('kalesma.vip_creator', '', true);
  UPDATE public.creator_vip_codes SET redeemed_by=_user_id, redeemed_at=now(), feedback=left(trim(_feedback), 2000) WHERE id=row_c.id;
  RETURN res;
END $$;
REVOKE ALL ON FUNCTION public.redeem_creator_vip(uuid, text, text) FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.advisor_rate_limits (
  key text PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  hits integer NOT NULL DEFAULT 1
);
REVOKE ALL ON public.advisor_rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.advisor_rate_limits TO service_role;
ALTER TABLE public.advisor_rate_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.consume_advisor_limit(_key text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cur public.advisor_rate_limits%ROWTYPE;
BEGIN
  IF length(coalesce(_key, '')) < 16 THEN RETURN false; END IF;
  SELECT * INTO cur FROM public.advisor_rate_limits WHERE key = _key FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO public.advisor_rate_limits(key, window_start, hits) VALUES (_key, now(), 1);
    RETURN true;
  END IF;
  IF cur.window_start < now() - interval '1 hour' THEN
    UPDATE public.advisor_rate_limits SET window_start = now(), hits = 1 WHERE key = _key;
    RETURN true;
  END IF;
  IF cur.hits >= 20 THEN
    RETURN false;
  END IF;
  UPDATE public.advisor_rate_limits SET hits = cur.hits + 1 WHERE key = _key;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_advisor_limit(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_advisor_limit(text) TO service_role;