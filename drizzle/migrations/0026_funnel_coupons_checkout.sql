-- create_plan_order already writes 'expired' for stale 72h reservations; allow it.
ALTER TABLE public.event_purchases DROP CONSTRAINT IF EXISTS event_purchases_status;
ALTER TABLE public.event_purchases ADD CONSTRAINT event_purchases_status
  CHECK (status = ANY (ARRAY['pending'::text, 'paid'::text, 'refunded'::text, 'expired'::text]));

ALTER TABLE public.event_purchases
  ADD COLUMN IF NOT EXISTS base_amount numeric(10,2),
  ADD COLUMN IF NOT EXISTS coupon_code text,
  ADD COLUMN IF NOT EXISTS discount_amount numeric(10,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS addon_photo_stream boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS bundle text,
  ADD COLUMN IF NOT EXISTS iris_declared_at timestamptz;
ALTER TABLE public.event_purchases ADD CONSTRAINT event_purchases_bundle CHECK (bundle IS NULL OR bundle = 'premium_concierge');
ALTER TABLE public.event_purchases ADD CONSTRAINT event_purchases_discount CHECK (discount_amount >= 0);

-- Coupons
CREATE TABLE public.coupons (
  code text PRIMARY KEY CHECK (code ~ '^[A-Z0-9]{3,20}$'),
  description text,
  percent_off numeric(5,2) CHECK (percent_off > 0 AND percent_off <= 20),
  amount_off numeric(10,2) CHECK (amount_off > 0),
  plan text CHECK (plan IS NULL OR plan IN ('standard', 'premium')),
  starts_at timestamptz,
  expires_at timestamptz,
  valid_hours integer CHECK (valid_hours > 0),
  unlock_trigger text CHECK (unlock_trigger IS NULL OR unlock_trigger IN ('checklist_email', 'guest_limit')),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT coupons_one_kind CHECK ((percent_off IS NULL) <> (amount_off IS NULL)),
  CONSTRAINT coupons_unlock_hours CHECK ((unlock_trigger IS NULL) = (valid_hours IS NULL))
);
GRANT SELECT ON public.coupons TO authenticated;
GRANT ALL ON public.coupons TO service_role;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read coupons" ON public.coupons FOR SELECT TO authenticated USING (public.is_admin());

INSERT INTO public.coupons (code, description, percent_off, amount_off, plan, starts_at, expires_at, valid_hours, unlock_trigger) VALUES
  ('CHECKLIST15', '-15% Premium, 7 days after the checklist email', 15, NULL, 'premium', NULL, NULL, 168, 'checklist_email'),
  ('LIMIT40', 'Basic 49 instead of 59, 48h after reaching 40 guests', NULL, 10, 'standard', NULL, NULL, 48, 'guest_limit'),
  ('BF2027', 'Black Friday: Premium 95 instead of 119', NULL, 24, 'premium', '2026-11-27 00:00:00+02', '2026-11-30 23:59:59+02', NULL, NULL),
  ('FRIEND10', '-10% on any paid plan', 10, NULL, NULL, NULL, NULL, NULL, NULL);

-- When a time-limited coupon was unlocked for an account (written only by the system)
CREATE TABLE public.coupon_unlocks (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL REFERENCES public.coupons(code) ON DELETE CASCADE,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, code)
);
GRANT SELECT ON public.coupon_unlocks TO authenticated;
GRANT ALL ON public.coupon_unlocks TO service_role;
ALTER TABLE public.coupon_unlocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads own unlocks" ON public.coupon_unlocks FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin());

-- Records the moment the caller reached the free guest limit (40); returns that moment.
CREATE OR REPLACE FUNCTION public.mark_guest_limit_reached()
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  n bigint;
  at timestamptz;
BEGIN
  IF uid IS NULL THEN RETURN NULL; END IF;
  SELECT count(*) INTO n FROM public.wedding_guests WHERE user_id = uid;
  IF n >= 40 THEN
    INSERT INTO public.coupon_unlocks (user_id, code)
    SELECT uid, c.code FROM public.coupons c WHERE c.unlock_trigger = 'guest_limit'
    ON CONFLICT DO NOTHING;
  END IF;
  SELECT min(u.unlocked_at) INTO at FROM public.coupon_unlocks u
    JOIN public.coupons c ON c.code = u.code
    WHERE u.user_id = uid AND c.unlock_trigger = 'guest_limit';
  RETURN at;
END $$;
REVOKE ALL ON FUNCTION public.mark_guest_limit_reached() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_guest_limit_reached() TO authenticated;

-- Everything needed to judge one typed coupon for the caller: the coupon, its unlock moment, the event date.
CREATE OR REPLACE FUNCTION public.coupon_context(_code text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  c public.coupons%ROWTYPE;
  unlocked timestamptz;
  ev date;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT event_date INTO ev FROM public.wedding_invitations WHERE user_id = uid;
  SELECT * INTO c FROM public.coupons WHERE code = upper(btrim(coalesce(_code, ''))) AND active;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('coupon', NULL, 'unlocked_at', NULL, 'event_date', ev);
  END IF;
  IF c.unlock_trigger = 'guest_limit' THEN
    SELECT unlocked_at INTO unlocked FROM public.coupon_unlocks WHERE user_id = uid AND code = c.code;
  ELSIF c.unlock_trigger = 'checklist_email' THEN
    SELECT min(created_at) INTO unlocked FROM public.leads
      WHERE source = 'checklist_lead' AND lower(email) = lower(coalesce(auth.email(), '-'));
  END IF;
  RETURN jsonb_build_object(
    'coupon', jsonb_build_object(
      'code', c.code, 'percent_off', c.percent_off, 'amount_off', c.amount_off, 'plan', c.plan,
      'starts_at', c.starts_at, 'expires_at', c.expires_at, 'valid_hours', c.valid_hours,
      'unlock_trigger', c.unlock_trigger, 'active', c.active),
    'unlocked_at', unlocked,
    'event_date', ev);
END $$;
REVOKE ALL ON FUNCTION public.coupon_context(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.coupon_context(text) TO authenticated;

-- Started checkouts (abandoned ones are shown to the admin after 24h)
CREATE TABLE public.checkout_starts (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan text NOT NULL CHECK (plan IN ('standard', 'premium')),
  bundle text CHECK (bundle IS NULL OR bundle = 'premium_concierge'),
  addon_photo_stream boolean NOT NULL DEFAULT false,
  coupon_code text CHECK (coupon_code IS NULL OR char_length(coupon_code) <= 20),
  amount numeric(10,2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 30),
  purchase_id uuid REFERENCES public.event_purchases(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX checkout_starts_created_idx ON public.checkout_starts (created_at DESC);
CREATE INDEX checkout_starts_user_idx ON public.checkout_starts (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.checkout_starts TO authenticated;
GRANT ALL ON public.checkout_starts TO service_role;
ALTER TABLE public.checkout_starts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads own checkouts" ON public.checkout_starts FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Owner starts checkout" ON public.checkout_starts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owner updates own checkout" ON public.checkout_starts FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Site visits by source
CREATE TABLE public.site_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id uuid NOT NULL,
  utm_source text CHECK (utm_source IS NULL OR char_length(utm_source) <= 100),
  utm_medium text CHECK (utm_medium IS NULL OR char_length(utm_medium) <= 100),
  utm_campaign text CHECK (utm_campaign IS NULL OR char_length(utm_campaign) <= 100),
  referrer_host text CHECK (referrer_host IS NULL OR char_length(referrer_host) <= 200),
  landing_path text NOT NULL CHECK (char_length(landing_path) BETWEEN 1 AND 300),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX site_visits_created_idx ON public.site_visits (created_at DESC);
GRANT INSERT ON public.site_visits TO anon, authenticated;
GRANT ALL ON public.site_visits TO service_role;
ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone records a visit" ON public.site_visits FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Admin funnel report
CREATE OR REPLACE FUNCTION public.admin_funnel_stats(_since timestamptz)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  since timestamptz := coalesce(_since, '-infinity'::timestamptz);
  result jsonb;
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT jsonb_build_object(
    'visitors', (SELECT count(DISTINCT visitor_id) FROM public.site_visits WHERE created_at >= since),
    'visits', (SELECT count(*) FROM public.site_visits WHERE created_at >= since),
    'sources', (SELECT coalesce(jsonb_agg(jsonb_build_object('source', s.source, 'visitors', s.visitors, 'visits', s.visits) ORDER BY s.visitors DESC), '[]'::jsonb)
      FROM (
        SELECT coalesce(nullif(lower(btrim(utm_source)), ''), CASE WHEN referrer_host IS NOT NULL THEN 'ref:' || referrer_host END, '(direct)') AS source,
               count(DISTINCT visitor_id) AS visitors, count(*) AS visits
        FROM public.site_visits WHERE created_at >= since GROUP BY 1
      ) s),
    'signups', (SELECT count(*) FROM public.profiles WHERE created_at >= since),
    'invited10', (SELECT count(*) FROM (
        SELECT g.user_id FROM public.wedding_guests g JOIN public.profiles p ON p.id = g.user_id
        WHERE p.created_at >= since GROUP BY g.user_id HAVING count(*) >= 10) t),
    'payers', (SELECT count(DISTINCT user_id) FROM public.event_purchases WHERE status = 'paid' AND environment = 'live' AND paid_at >= since),
    'payments', (SELECT count(*) FROM public.event_purchases WHERE status = 'paid' AND environment = 'live' AND paid_at >= since),
    'revenue', (SELECT coalesce(sum(amount), 0) FROM public.event_purchases WHERE status = 'paid' AND environment = 'live' AND paid_at >= since),
    'coupons', (SELECT coalesce(jsonb_agg(jsonb_build_object('code', c.code, 'count', c.n, 'discount', c.discount) ORDER BY c.n DESC), '[]'::jsonb)
      FROM (
        SELECT coupon_code AS code, count(*) AS n, coalesce(sum(discount_amount), 0) AS discount
        FROM public.event_purchases
        WHERE status = 'paid' AND environment = 'live' AND paid_at >= since AND coupon_code IS NOT NULL
        GROUP BY 1
      ) c)
  ) INTO result;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.admin_funnel_stats(timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_funnel_stats(timestamptz) TO authenticated;

-- Checkouts started more than 24h ago that were not paid (latest per account)
CREATE OR REPLACE FUNCTION public.admin_abandoned_checkouts()
RETURNS TABLE (id uuid, user_id uuid, email text, full_name text, plan text, bundle text, addon_photo_stream boolean,
               coupon_code text, amount numeric, phone text, created_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'forbidden'; END IF;
  RETURN QUERY
  SELECT x.id, x.user_id, x.email, x.full_name, x.plan, x.bundle, x.addon_photo_stream, x.coupon_code, x.amount, x.phone, x.created_at
  FROM (
    SELECT DISTINCT ON (cs.user_id) cs.id, cs.user_id, p.email, p.full_name, cs.plan, cs.bundle, cs.addon_photo_stream,
           cs.coupon_code, cs.amount, cs.phone, cs.created_at
    FROM public.checkout_starts cs
    LEFT JOIN public.profiles p ON p.id = cs.user_id
    WHERE cs.created_at < now() - interval '24 hours'
      AND NOT EXISTS (
        SELECT 1 FROM public.event_purchases ep
        WHERE ep.user_id = cs.user_id AND ep.status = 'paid' AND ep.paid_at >= cs.created_at)
    ORDER BY cs.user_id, cs.created_at DESC
  ) x
  ORDER BY x.created_at DESC
  LIMIT 300;
END $$;
REVOKE ALL ON FUNCTION public.admin_abandoned_checkouts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_abandoned_checkouts() TO authenticated;