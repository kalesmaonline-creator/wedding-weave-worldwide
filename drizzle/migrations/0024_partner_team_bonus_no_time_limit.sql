CREATE OR REPLACE FUNCTION public.create_partner_commission(_purchase_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  p public.event_purchases%ROWTYPE;
  r public.purchase_referrals%ROWTYPE;
  pt public.partners%ROWTYPE;
  sp public.partners%ROWTYPE;
  cfg public.referral_settings%ROWTYPE;
  v_rate numeric; v_base numeric; v_amount numeric; t_amount numeric;
  v_review boolean := false; v_reason text := NULL;
  t_review boolean; t_reason text;
  buyer_email text; buyer_name text; partner_auth_email text; sponsor_auth_email text;
  new_id uuid;
BEGIN
  SELECT * INTO p FROM public.event_purchases WHERE id = _purchase_id;
  IF NOT FOUND OR p.status <> 'paid' OR p.plan NOT IN ('standard', 'premium') THEN RETURN NULL; END IF;
  SELECT * INTO r FROM public.purchase_referrals WHERE purchase_id = _purchase_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO pt FROM public.partners WHERE id = r.partner_id;
  IF NOT FOUND OR pt.status <> 'approved' THEN RETURN NULL; END IF;
  SELECT * INTO cfg FROM public.referral_settings WHERE id = 1;

  v_rate := COALESCE(pt.commission_rate, cfg.commission_rate);
  v_base := CASE WHEN cfg.commission_base = 'net_of_vat' THEN round(p.amount / (1 + cfg.vat_rate), 2) ELSE p.amount END;
  v_amount := round(v_base * v_rate, 2);
  IF v_amount <= 0 THEN RETURN NULL; END IF;

  SELECT lower(btrim(email)), lower(btrim(coalesce(full_name, ''))) INTO buyer_email, buyer_name
    FROM public.profiles WHERE id = p.user_id;
  IF pt.user_id IS NOT NULL THEN
    SELECT lower(btrim(email)) INTO partner_auth_email FROM auth.users WHERE id = pt.user_id;
  END IF;
  IF pt.user_id IS NOT NULL AND pt.user_id = p.user_id THEN
    v_review := true; v_reason := 'Ίδιος λογαριασμός με τον συνεργάτη';
  ELSIF buyer_email IS NOT NULL AND buyer_email <> '' AND (buyer_email = lower(btrim(pt.email)) OR buyer_email = partner_auth_email) THEN
    v_review := true; v_reason := 'Ίδιο email με τον συνεργάτη';
  ELSIF buyer_name <> '' AND (buyer_name = lower(btrim(pt.contact_name)) OR buyer_name = lower(btrim(pt.business_name))) THEN
    v_review := true; v_reason := 'Ίδιο όνομα με τον συνεργάτη';
  END IF;

  INSERT INTO public.partner_commissions
    (purchase_id, partner_id, buyer_user_id, plan, base_amount, rate, amount, source, hold_until, needs_review, review_reason, tier)
  VALUES
    (_purchase_id, r.partner_id, p.user_id, p.plan, v_base, v_rate, v_amount, r.source,
     COALESCE(p.paid_at, now()) + make_interval(days => cfg.hold_days), v_review, v_reason, 1)
  ON CONFLICT (purchase_id, tier) DO NOTHING
  RETURNING id INTO new_id;

  -- Team bonus (level 2): paid by Kalesma on top, never deducted from the member. Only from a real paid order,
  -- only one level up, with no time limit.
  IF new_id IS NOT NULL AND pt.sponsor_partner_id IS NOT NULL AND COALESCE(cfg.team_rate, 0) > 0
     AND pt.sponsor_set_at IS NOT NULL THEN
    SELECT * INTO sp FROM public.partners WHERE id = pt.sponsor_partner_id;
    IF FOUND AND sp.status = 'approved' AND sp.id <> pt.id THEN
      t_amount := round(v_base * cfg.team_rate, 2);
      t_review := v_review; t_reason := v_reason;
      IF sp.user_id IS NOT NULL THEN
        SELECT lower(btrim(email)) INTO sponsor_auth_email FROM auth.users WHERE id = sp.user_id;
      END IF;
      IF sp.user_id IS NOT NULL AND sp.user_id = p.user_id THEN
        t_review := true; t_reason := 'Ίδιος λογαριασμός με τον αρχηγό ομάδας';
      ELSIF buyer_email IS NOT NULL AND buyer_email <> '' AND (buyer_email = lower(btrim(sp.email)) OR buyer_email = sponsor_auth_email) THEN
        t_review := true; t_reason := 'Ίδιο email με τον αρχηγό ομάδας';
      END IF;
      IF t_amount > 0 THEN
        INSERT INTO public.partner_commissions
          (purchase_id, partner_id, buyer_user_id, plan, base_amount, rate, amount, source, hold_until, needs_review, review_reason, tier)
        VALUES
          (_purchase_id, sp.id, p.user_id, p.plan, v_base, cfg.team_rate, t_amount, r.source,
           COALESCE(p.paid_at, now()) + make_interval(days => cfg.hold_days), t_review, t_reason, 2)
        ON CONFLICT (purchase_id, tier) DO NOTHING;
      END IF;
    END IF;
  END IF;
  RETURN new_id;
END $function$;
COMMENT ON COLUMN public.referral_settings.team_months IS 'DEPRECATED: team bonus has no time limit';