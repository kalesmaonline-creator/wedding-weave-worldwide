-- 1. Creation timestamps are set by the database, never by the caller.
CREATE OR REPLACE FUNCTION public.pin_created_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('postgres', 'service_role', 'supabase_admin') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN NEW.created_at := now(); ELSE NEW.created_at := OLD.created_at; END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS pin_created_at ON public.guestbook_entries;
CREATE TRIGGER pin_created_at BEFORE INSERT OR UPDATE ON public.guestbook_entries FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();
DROP TRIGGER IF EXISTS pin_created_at ON public.profiles;
CREATE TRIGGER pin_created_at BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();
DROP TRIGGER IF EXISTS pin_created_at ON public.ai_leads;
CREATE TRIGGER pin_created_at BEFORE INSERT OR UPDATE ON public.ai_leads FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();
DROP TRIGGER IF EXISTS pin_created_at ON public.vendor_applications;
CREATE TRIGGER pin_created_at BEFORE INSERT OR UPDATE ON public.vendor_applications FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();
DROP TRIGGER IF EXISTS pin_created_at ON public.checkout_starts;
CREATE TRIGGER pin_created_at BEFORE INSERT OR UPDATE ON public.checkout_starts FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();

CREATE OR REPLACE FUNCTION public.pin_invitation_timestamps()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('postgres', 'service_role', 'supabase_admin') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN NEW.created_at := now(); ELSE NEW.created_at := OLD.created_at; END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS pin_invitation_timestamps ON public.wedding_invitations;
CREATE TRIGGER pin_invitation_timestamps BEFORE INSERT OR UPDATE ON public.wedding_invitations FOR EACH ROW EXECUTE FUNCTION public.pin_invitation_timestamps();

-- 2. Vendor profile: paid placement and creation date are server-only, admins included.
CREATE OR REPLACE FUNCTION public.guard_vendor_profile()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE uid uuid := auth.uid(); prefix text; old_logo text; old_photos text[];
BEGIN
 IF auth.role() = 'service_role' OR (auth.role() IS NULL AND uid IS NULL) THEN RETURN NEW; END IF;
 IF TG_OP = 'INSERT' THEN NEW.pro_until := NULL; NEW.created_at := now();
 ELSE NEW.pro_until := OLD.pro_until; NEW.created_at := OLD.created_at; END IF;
 IF public.has_role(uid, 'admin') THEN RETURN NEW; END IF;
 IF TG_OP = 'INSERT' THEN
  NEW.approved := false; NEW.published_at := NULL; NEW.application_id := NULL;
  NEW.founding_partner_until := NULL; NEW.founding_partner_awarded_at := NULL; NEW.founding_partner_considered := false;
  old_logo := NULL; old_photos := '{}';
 ELSE
  NEW.user_id := OLD.user_id; NEW.application_id := OLD.application_id; NEW.published_at := OLD.published_at;
  NEW.approved := OLD.approved;
  NEW.founding_partner_until := OLD.founding_partner_until; NEW.founding_partner_awarded_at := OLD.founding_partner_awarded_at; NEW.founding_partner_considered := OLD.founding_partner_considered;
  old_logo := OLD.logo_path; old_photos := coalesce(OLD.photo_paths, '{}');
 END IF;
 prefix := uid::text || '/';
 IF NEW.logo_path IS NOT NULL AND NEW.logo_path IS DISTINCT FROM old_logo
    AND (uid IS NULL OR NOT starts_with(NEW.logo_path, prefix) OR position('..' in NEW.logo_path) > 0) THEN
  RAISE EXCEPTION 'invalid_media_path';
 END IF;
 IF EXISTS (
  SELECT 1 FROM unnest(coalesce(NEW.photo_paths, '{}'::text[])) AS p
  WHERE NOT (p = ANY(old_photos)) AND (uid IS NULL OR NOT starts_with(p, prefix) OR position('..' in p) > 0)
 ) THEN
  RAISE EXCEPTION 'invalid_media_path';
 END IF;
 NEW.media_approved := true;
 RETURN NEW;
END $function$;

-- 3. Printable orders: nobody moves an order to another account or settles their own.
CREATE OR REPLACE FUNCTION public.guard_printable_order()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('postgres', 'service_role', 'supabase_admin') THEN RETURN NEW; END IF;
  NEW.user_id := OLD.user_id; NEW.product := OLD.product; NEW.amount := OLD.amount;
  NEW.currency := OLD.currency; NEW.created_at := OLD.created_at;
  IF OLD.user_id = (select auth.uid()) AND NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'own_order';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_printable_order ON public.printable_orders;
CREATE TRIGGER guard_printable_order BEFORE UPDATE ON public.printable_orders FOR EACH ROW EXECUTE FUNCTION public.guard_printable_order();

-- 4. Quote requests.
DROP POLICY IF EXISTS "Vendors read own requests" ON public.quote_requests;
DROP POLICY IF EXISTS "Couples create own requests" ON public.quote_requests;
CREATE POLICY "Couples create own requests" ON public.quote_requests FOR INSERT TO authenticated
WITH CHECK (
  (select auth.uid()) = user_id AND status = 'sent' AND reply IS NULL
  AND public.user_has_paid_plan((select auth.uid()))
  AND EXISTS (
    SELECT 1 FROM public.vendor_profiles vp
    WHERE vp.id::text = regexp_replace(vendor_id, '^v:', '') AND (vp.approved OR vp.published_at IS NOT NULL)
  )
);

CREATE OR REPLACE FUNCTION public.guard_quote_request()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('postgres', 'service_role', 'supabase_admin') THEN RETURN NEW; END IF;
  IF OLD.user_id = (select auth.uid()) THEN RAISE EXCEPTION 'own_request'; END IF;
  NEW.user_id := OLD.user_id; NEW.vendor_id := OLD.vendor_id; NEW.created_at := OLD.created_at;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_quote_request ON public.quote_requests;
CREATE TRIGGER guard_quote_request BEFORE UPDATE ON public.quote_requests FOR EACH ROW EXECUTE FUNCTION public.guard_quote_request();

-- 5. Pricing controls are read by the admin area only; public prices come from the server.
DROP POLICY IF EXISTS "Anyone reads pricing" ON public.pricing_config;
CREATE POLICY "Admins read pricing" ON public.pricing_config FOR SELECT TO authenticated
USING ((select public.is_admin()));
REVOKE SELECT ON public.pricing_config FROM anon;

-- 6. Paid-plan checks: own account only; Basic + Live Photo Stream counts as Basic; guest caps 20 / 150 / unlimited.
CREATE OR REPLACE FUNCTION public.user_has_paid_plan(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    (auth.uid() IS NULL OR auth.uid() = _user_id)
    AND (
      public.has_role(_user_id, 'admin')
      OR EXISTS (
        SELECT 1 FROM public.event_purchases
        WHERE user_id = _user_id AND status = 'paid' AND environment = 'live'
          AND plan IN ('standard', 'premium', 'basic_lps')
      )
    );
$$;

CREATE OR REPLACE FUNCTION public.user_can_add_guest(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    (auth.uid() IS NULL OR auth.uid() = _user_id)
    AND (
      public.has_role(_user_id, 'admin')
      OR EXISTS (
        SELECT 1 FROM public.event_purchases
        WHERE user_id = _user_id AND status = 'paid' AND environment = 'live' AND plan = 'premium'
      )
      OR (SELECT count(*) FROM public.wedding_guests WHERE user_id = _user_id) <
         CASE WHEN EXISTS (
           SELECT 1 FROM public.event_purchases
           WHERE user_id = _user_id AND status = 'paid' AND environment = 'live' AND plan IN ('standard', 'basic_lps')
         ) THEN 150 ELSE 20 END
    );
$$;
REVOKE ALL ON FUNCTION public.user_has_paid_plan(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_has_paid_plan(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.user_can_add_guest(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_can_add_guest(uuid) TO authenticated, service_role;

-- 7. VIP30 never reactivates a suspended partner.
CREATE OR REPLACE FUNCTION public.redeem_vip30(_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  used bigint; reserved bigint; pid uuid; partner_row public.partners%ROWTYPE; prof record; v_code text; vp record;
  via_creator boolean := coalesce(current_setting('kalesma.vip_creator', true), '') = '1';
BEGIN
  PERFORM pg_advisory_xact_lock(20261103, 30);
  IF EXISTS (SELECT 1 FROM public.promo_redemptions WHERE code='VIP30' AND user_id=_user_id) THEN
    RETURN jsonb_build_object('ok', true, 'already', true);
  END IF;
  SELECT count(*) INTO used FROM public.promo_redemptions WHERE code='VIP30';
  SELECT count(*) INTO reserved FROM public.creator_vip_codes WHERE redeemed_at IS NULL;
  IF via_creator THEN reserved := greatest(reserved - 1, 0); END IF;
  IF used + reserved >= 30 THEN RAISE EXCEPTION 'vip30_exhausted'; END IF;

  INSERT INTO public.event_purchases (user_id, plan, amount, currency, status, paid_at, environment, is_early_bird, price_set_at)
  VALUES (_user_id, 'premium', 0, 'EUR', 'paid', now(), 'live', false, now()) RETURNING id INTO pid;

  SELECT id, business_name, phone INTO vp FROM public.vendor_profiles WHERE user_id=_user_id LIMIT 1;
  IF vp.id IS NOT NULL THEN
    UPDATE public.vendor_profiles SET founding_partner_considered=true,
      founding_partner_awarded_at=COALESCE(founding_partner_awarded_at, now()),
      founding_partner_until=GREATEST(COALESCE(founding_partner_until, CURRENT_DATE), (CURRENT_DATE + interval '3 months')::date)
    WHERE id=vp.id;
  END IF;

  SELECT * INTO partner_row FROM public.partners WHERE user_id=_user_id;
  IF FOUND THEN
    UPDATE public.partners SET status='approved', commission_rate=0.20, reviewed_at=now()
     WHERE id=partner_row.id AND status <> 'suspended';
  ELSE
    SELECT full_name, email INTO prof FROM public.profiles WHERE id=_user_id;
    LOOP
      v_code := 'VIP' || upper(substr(md5(random()::text), 1, 6));
      EXIT WHEN NOT EXISTS (SELECT 1 FROM public.partners WHERE code=v_code);
    END LOOP;
    INSERT INTO public.partners (user_id, code, status, contact_name, business_name, service_type, email, phone, terms_accepted_at, commission_rate, source, reviewed_at, review_note)
    VALUES (_user_id, v_code, 'approved', COALESCE(NULLIF(prof.full_name,''), prof.email, 'VIP30'),
      COALESCE(vp.business_name, NULLIF(prof.full_name,''), 'VIP30'), 'VIP30', COALESCE(prof.email,''), COALESCE(vp.phone,'-'),
      now(), 0.20, 'partner_form', now(), 'Αυτόματη ενεργοποίηση με κωδικό VIP30')
    RETURNING * INTO partner_row;
  END IF;

  INSERT INTO public.promo_redemptions (code, user_id, purchase_id, partner_id) VALUES ('VIP30', _user_id, pid, partner_row.id);
  RETURN jsonb_build_object('ok', true, 'already', false, 'partner_code', partner_row.code, 'founding', vp.id IS NOT NULL, 'remaining', 29 - used - reserved);
END $function$;