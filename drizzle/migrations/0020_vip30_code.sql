CREATE TABLE public.promo_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  user_id uuid NOT NULL,
  purchase_id uuid,
  partner_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (code, user_id)
);
GRANT SELECT ON public.promo_redemptions TO authenticated;
GRANT ALL ON public.promo_redemptions TO service_role;
ALTER TABLE public.promo_redemptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own redemptions readable" ON public.promo_redemptions FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE OR REPLACE FUNCTION public.redeem_vip30(_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  used bigint; pid uuid; partner_row public.partners%ROWTYPE; prof record; v_code text; vp record;
BEGIN
  PERFORM pg_advisory_xact_lock(20261103, 30);
  IF EXISTS (SELECT 1 FROM public.promo_redemptions WHERE code='VIP30' AND user_id=_user_id) THEN
    RETURN jsonb_build_object('ok', true, 'already', true);
  END IF;
  SELECT count(*) INTO used FROM public.promo_redemptions WHERE code='VIP30';
  IF used >= 30 THEN RAISE EXCEPTION 'vip30_exhausted'; END IF;

  -- 1. Free Premium, immediately paid
  INSERT INTO public.event_purchases (user_id, plan, amount, currency, status, paid_at, environment, is_early_bird, price_set_at)
  VALUES (_user_id, 'premium', 0, 'EUR', 'paid', now(), 'live', false, now()) RETURNING id INTO pid;

  -- 2. Founding partner: 3 months 0% commission for an existing vendor profile
  SELECT id, business_name, phone INTO vp FROM public.vendor_profiles WHERE user_id=_user_id LIMIT 1;
  IF vp.id IS NOT NULL THEN
    UPDATE public.vendor_profiles SET founding_partner_considered=true,
      founding_partner_awarded_at=COALESCE(founding_partner_awarded_at, now()),
      founding_partner_until=GREATEST(COALESCE(founding_partner_until, CURRENT_DATE), (CURRENT_DATE + interval '3 months')::date)
    WHERE id=vp.id;
  END IF;

  -- 3. Approved referral partner at 20%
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
  RETURN jsonb_build_object('ok', true, 'already', false, 'partner_code', partner_row.code, 'founding', vp.id IS NOT NULL, 'remaining', 29 - used);
END $$;
REVOKE ALL ON FUNCTION public.redeem_vip30(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_vip30(uuid) TO service_role;