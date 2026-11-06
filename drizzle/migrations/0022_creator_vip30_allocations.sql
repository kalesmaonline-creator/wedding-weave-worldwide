CREATE TABLE public.creator_vip_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.partners(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid,
  redeemed_by uuid,
  redeemed_at timestamptz,
  feedback text
);
GRANT SELECT ON public.creator_vip_codes TO authenticated;
GRANT ALL ON public.creator_vip_codes TO service_role;
ALTER TABLE public.creator_vip_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read creator vip codes" ON public.creator_vip_codes FOR SELECT TO authenticated USING (public.is_admin());

-- Seats left = 30 - (redeemed VIP30) - (allocated creator codes not yet redeemed)
CREATE OR REPLACE FUNCTION public.vip30_seats_left()
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT 30 - (SELECT count(*) FROM public.promo_redemptions WHERE code='VIP30')::int
            - (SELECT count(*) FROM public.creator_vip_codes WHERE redeemed_at IS NULL)::int
$$;

CREATE OR REPLACE FUNCTION public.allocate_creator_vip(_partner_id uuid, _admin uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_code text;
BEGIN
  PERFORM pg_advisory_xact_lock(20261103, 30);
  IF public.vip30_seats_left() <= 0 THEN RAISE EXCEPTION 'vip30_exhausted'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.partners WHERE id=_partner_id AND status='approved') THEN RAISE EXCEPTION 'partner_not_approved'; END IF;
  LOOP
    v_code := 'VIP30-' || upper(substr(md5(random()::text), 1, 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.creator_vip_codes WHERE code=v_code);
  END LOOP;
  INSERT INTO public.creator_vip_codes (partner_id, code, created_by) VALUES (_partner_id, v_code, _admin);
  RETURN v_code;
END $$;
REVOKE ALL ON FUNCTION public.allocate_creator_vip(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- Public VIP30 must also respect seats reserved for creator giveaways.
CREATE OR REPLACE FUNCTION public.redeem_vip30(_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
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
    UPDATE public.partners SET status='approved', commission_rate=0.20, reviewed_at=now() WHERE id=partner_row.id;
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
END $$;
REVOKE ALL ON FUNCTION public.redeem_vip30(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.redeem_creator_vip(_user_id uuid, _code text, _feedback text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE row_c public.creator_vip_codes%ROWTYPE; res jsonb; owner uuid;
BEGIN
  IF length(trim(coalesce(_feedback,''))) < 20 THEN RAISE EXCEPTION 'feedback_required'; END IF;
  SELECT * INTO row_c FROM public.creator_vip_codes WHERE code=upper(trim(_code)) FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'invalid_promo_code'; END IF;
  IF row_c.redeemed_at IS NOT NULL THEN RAISE EXCEPTION 'code_used'; END IF;
  SELECT user_id INTO owner FROM public.partners WHERE id=row_c.partner_id;
  IF owner = _user_id THEN RAISE EXCEPTION 'own_code'; END IF;
  IF EXISTS (SELECT 1 FROM public.promo_redemptions WHERE code='VIP30' AND user_id=_user_id) THEN RAISE EXCEPTION 'already_vip'; END IF;
  PERFORM set_config('kalesma.vip_creator', '1', true);
  res := public.redeem_vip30(_user_id);
  PERFORM set_config('kalesma.vip_creator', '', true);
  UPDATE public.creator_vip_codes SET redeemed_by=_user_id, redeemed_at=now(), feedback=left(trim(_feedback), 2000) WHERE id=row_c.id;
  RETURN res;
END $$;
REVOKE ALL ON FUNCTION public.redeem_creator_vip(uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.vip30_seats_left() FROM PUBLIC, anon;