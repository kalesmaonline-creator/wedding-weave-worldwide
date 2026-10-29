-- Partner (referral) programme + marketing consent.
-- ADDITIVE ONLY: new tables and functions. Nothing existing is altered, so the 5% vendor booking
-- commission (bookings, vendor_profiles, commission.ts) is untouched and kept entirely separate.
-- All writes go through server functions using the service role; browsers only get narrow SELECT policies.

-- ---------------------------------------------------------------------------
-- Settings (single row, editable from /admin)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.referral_settings (
  id integer PRIMARY KEY DEFAULT 1,
  commission_rate numeric(5,4) NOT NULL DEFAULT 0.2000,
  attribution_window_days integer NOT NULL DEFAULT 60,
  hold_days integer NOT NULL DEFAULT 14,           -- aligned with the 14-day money-back guarantee in /refund
  min_payout numeric(10,2) NOT NULL DEFAULT 30,
  commission_base text NOT NULL DEFAULT 'gross',   -- 'gross' = amount the couple paid, 'net_of_vat' = amount / (1 + vat_rate)
  vat_rate numeric(5,4) NOT NULL DEFAULT 0.2400,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT referral_settings_single CHECK (id = 1),
  CONSTRAINT referral_settings_rate CHECK (commission_rate >= 0 AND commission_rate <= 1),
  CONSTRAINT referral_settings_window CHECK (attribution_window_days BETWEEN 1 AND 365),
  CONSTRAINT referral_settings_hold CHECK (hold_days BETWEEN 0 AND 365),
  CONSTRAINT referral_settings_min CHECK (min_payout >= 0),
  CONSTRAINT referral_settings_base CHECK (commission_base IN ('gross', 'net_of_vat')),
  CONSTRAINT referral_settings_vat CHECK (vat_rate >= 0 AND vat_rate <= 1)
);
INSERT INTO public.referral_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Partners
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,  -- keep the record for accounting if the account is deleted
  code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending',
  contact_name text NOT NULL,
  business_name text NOT NULL,
  service_type text NOT NULL,
  website text,
  instagram text,
  email text NOT NULL,
  phone text NOT NULL,
  terms_accepted_at timestamptz NOT NULL,
  commission_rate numeric(5,4),                                      -- NULL = use the default from referral_settings
  payout_iban text,
  review_note text,
  source text NOT NULL DEFAULT 'partner_form',
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid,
  CONSTRAINT partners_status CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  CONSTRAINT partners_code_format CHECK (code ~ '^[A-Z0-9]{5,12}$'),
  CONSTRAINT partners_rate CHECK (commission_rate IS NULL OR (commission_rate >= 0 AND commission_rate <= 1)),
  CONSTRAINT partners_source CHECK (source IN ('partner_form', 'vendor_form'))
);
CREATE INDEX IF NOT EXISTS partners_email_idx ON public.partners (lower(email));

-- ---------------------------------------------------------------------------
-- Click counter (no visitor identity stored), attribution, order link, commissions
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.referral_clicks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  partner_id uuid NOT NULL REFERENCES public.partners(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS referral_clicks_partner_idx ON public.referral_clicks (partner_id, created_at);

-- Which partner a signed-in user was last referred by (last valid referral wins).
CREATE TABLE IF NOT EXISTS public.referral_attributions (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  partner_id uuid NOT NULL REFERENCES public.partners(id) ON DELETE CASCADE,
  seen_at timestamptz NOT NULL,
  claimed_at timestamptz NOT NULL DEFAULT now()
);

-- The partner credited for one specific order (decided when the couple requests the payment).
CREATE TABLE IF NOT EXISTS public.purchase_referrals (
  purchase_id uuid PRIMARY KEY REFERENCES public.event_purchases(id) ON DELETE CASCADE,
  partner_id uuid NOT NULL REFERENCES public.partners(id) ON DELETE CASCADE,
  source text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT purchase_referrals_source CHECK (source IN ('link', 'code'))
);

-- One commission per order. Rate and amounts are stored here, so later setting changes never touch old orders.
CREATE TABLE IF NOT EXISTS public.partner_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  purchase_id uuid UNIQUE REFERENCES public.event_purchases(id) ON DELETE SET NULL,
  partner_id uuid NOT NULL REFERENCES public.partners(id) ON DELETE RESTRICT,
  buyer_user_id uuid,
  plan text NOT NULL,
  base_amount numeric(10,2) NOT NULL,
  rate numeric(5,4) NOT NULL,
  amount numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'hold',
  source text NOT NULL,
  hold_until timestamptz NOT NULL,
  needs_review boolean NOT NULL DEFAULT false,
  review_reason text,
  approved_at timestamptz,
  paid_out_at date,
  payout_reference text,
  cancelled_at timestamptz,
  cancel_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT partner_commissions_status CHECK (status IN ('hold', 'approved', 'paid', 'cancelled')),
  CONSTRAINT partner_commissions_plan CHECK (plan IN ('standard', 'premium')),
  CONSTRAINT partner_commissions_source CHECK (source IN ('link', 'code')),
  CONSTRAINT partner_commissions_amounts CHECK (base_amount >= 0 AND amount >= 0 AND rate >= 0 AND rate <= 1)
);
CREATE INDEX IF NOT EXISTS partner_commissions_partner_idx ON public.partner_commissions (partner_id, status);

-- ---------------------------------------------------------------------------
-- Marketing consent (opt-in, unticked by default). Date/time and source are recorded.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.marketing_consents (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  consent boolean NOT NULL DEFAULT false,
  consent_at timestamptz,
  source text,
  event_type text,
  withdrawn_at timestamptz,
  unsubscribe_token text NOT NULL UNIQUE DEFAULT replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT marketing_consents_source CHECK (source IS NULL OR source IN ('create', 'auth'))
);

-- Reads consent flags that the sign-up forms attach to the new user. A SECOND trigger, so the existing
-- handle_new_user trigger is untouched; any error here is swallowed so sign-up can never fail because of it.
CREATE OR REPLACE FUNCTION public.record_marketing_consent() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ok boolean; src text; ev text;
BEGIN
  BEGIN
    ok := lower(coalesce(NEW.raw_user_meta_data->>'marketing_consent', 'false')) = 'true';
    src := NEW.raw_user_meta_data->>'marketing_source';
    IF src IS NULL OR src NOT IN ('create', 'auth') THEN src := NULL; END IF;
    ev := left(NEW.raw_user_meta_data->>'event_type', 30);
    IF ok OR ev IS NOT NULL THEN
      INSERT INTO public.marketing_consents (user_id, consent, consent_at, source, event_type)
      VALUES (NEW.id, ok, CASE WHEN ok THEN now() END, src, ev)
      ON CONFLICT (user_id) DO NOTHING;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.record_marketing_consent() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS on_auth_user_marketing_consent ON auth.users;
CREATE TRIGGER on_auth_user_marketing_consent AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.record_marketing_consent();

-- ---------------------------------------------------------------------------
-- Commission lifecycle (callable by the server only)
-- ---------------------------------------------------------------------------
-- Called after an admin marks a purchase paid. Only paid standard/premium orders earn a commission.
CREATE OR REPLACE FUNCTION public.create_partner_commission(_purchase_id uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  p public.event_purchases%ROWTYPE;
  r public.purchase_referrals%ROWTYPE;
  pt public.partners%ROWTYPE;
  cfg public.referral_settings%ROWTYPE;
  v_rate numeric; v_base numeric; v_amount numeric;
  v_review boolean := false; v_reason text := NULL;
  buyer_email text; buyer_name text; partner_auth_email text;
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

  -- Self-referral screening: flag for manual review (the commission is kept, but never auto-approved).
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
    (purchase_id, partner_id, buyer_user_id, plan, base_amount, rate, amount, source, hold_until, needs_review, review_reason)
  VALUES
    (_purchase_id, r.partner_id, p.user_id, p.plan, v_base, v_rate, v_amount, r.source,
     COALESCE(p.paid_at, now()) + make_interval(days => cfg.hold_days), v_review, v_reason)
  ON CONFLICT (purchase_id) DO NOTHING
  RETURNING id INTO new_id;
  RETURN new_id;
END $$;

-- Refund / rejection: cancel while still held or approved; flag for review if it was already paid out.
CREATE OR REPLACE FUNCTION public.cancel_partner_commission(_purchase_id uuid, _reason text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.partner_commissions
     SET status = 'cancelled', cancelled_at = now(), cancel_reason = left(_reason, 300)
   WHERE purchase_id = _purchase_id AND status IN ('hold', 'approved');
  UPDATE public.partner_commissions
     SET needs_review = true,
         review_reason = coalesce(review_reason || ' · ', '') || 'Επιστροφή μετά την πληρωμή προς τον συνεργάτη'
   WHERE purchase_id = _purchase_id AND status = 'paid';
END $$;

-- Hold period over without a refund → approved (skips commissions flagged for review).
CREATE OR REPLACE FUNCTION public.approve_due_partner_commissions() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  UPDATE public.partner_commissions
     SET status = 'approved', approved_at = now()
   WHERE status = 'hold' AND hold_until <= now() AND NOT needs_review;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;

-- Accounts without a paid package (for the admin "started but did not pay" table).
CREATE OR REPLACE FUNCTION public.admin_unpaid_users() RETURNS TABLE (
  user_id uuid, email text, full_name text, signed_up_at timestamptz, last_activity_at timestamptz,
  has_consent boolean, event_type text, unsubscribe_token text
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT u.id, u.email::text, p.full_name, u.created_at, COALESCE(u.last_sign_in_at, u.created_at),
         COALESCE(mc.consent, false),
         COALESCE(mc.event_type, left(u.raw_user_meta_data->>'event_type', 30)),
         CASE WHEN COALESCE(mc.consent, false) THEN mc.unsubscribe_token END
    FROM auth.users u
    LEFT JOIN public.profiles p ON p.id = u.id
    LEFT JOIN public.marketing_consents mc ON mc.user_id = u.id
   WHERE NOT EXISTS (SELECT 1 FROM public.event_purchases ep WHERE ep.user_id = u.id AND ep.status = 'paid')
     AND NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = u.id AND r.role IN ('admin', 'vendor'))
   ORDER BY u.created_at DESC
   LIMIT 2000;
$$;

REVOKE ALL ON FUNCTION public.create_partner_commission(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.cancel_partner_commission(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.approve_due_partner_commissions() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_unpaid_users() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_partner_commission(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.cancel_partner_commission(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.approve_due_partner_commissions() TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_unpaid_users() TO service_role;

-- ---------------------------------------------------------------------------
-- Row level security: server (service role) writes everything; browsers get narrow reads only.
-- ---------------------------------------------------------------------------
ALTER TABLE public.referral_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_attributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_consents ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.referral_settings, public.partners, public.referral_clicks, public.referral_attributions,
  public.purchase_referrals, public.partner_commissions, public.marketing_consents TO service_role;
GRANT SELECT ON public.referral_settings, public.partners, public.referral_clicks, public.referral_attributions,
  public.purchase_referrals, public.partner_commissions, public.marketing_consents TO authenticated;

DROP POLICY IF EXISTS "Admins read referral settings" ON public.referral_settings;
CREATE POLICY "Admins read referral settings" ON public.referral_settings FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "Partners read own record" ON public.partners;
CREATE POLICY "Partners read own record" ON public.partners FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Admins read partners" ON public.partners;
CREATE POLICY "Admins read partners" ON public.partners FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "Admins read referral clicks" ON public.referral_clicks;
CREATE POLICY "Admins read referral clicks" ON public.referral_clicks FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "Admins read attributions" ON public.referral_attributions;
CREATE POLICY "Admins read attributions" ON public.referral_attributions FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "Admins read purchase referrals" ON public.purchase_referrals;
CREATE POLICY "Admins read purchase referrals" ON public.purchase_referrals FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "Admins read commissions" ON public.partner_commissions;
CREATE POLICY "Admins read commissions" ON public.partner_commissions FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "Users read own consent" ON public.marketing_consents;
CREATE POLICY "Users read own consent" ON public.marketing_consents FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Admins read consents" ON public.marketing_consents;
CREATE POLICY "Admins read consents" ON public.marketing_consents FOR SELECT TO authenticated USING (public.is_admin());
