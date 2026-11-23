ALTER TABLE public.event_purchases DROP CONSTRAINT event_purchases_plan;
ALTER TABLE public.event_purchases ADD CONSTRAINT event_purchases_plan
  CHECK (plan = ANY (ARRAY['free'::text, 'standard'::text, 'premium'::text, 'live_photo_stream'::text, 'basic_lps'::text]));

-- create_plan_order already marks stale 72h reservations 'expired'; the check must allow it.
ALTER TABLE public.event_purchases DROP CONSTRAINT event_purchases_status;
ALTER TABLE public.event_purchases ADD CONSTRAINT event_purchases_status
  CHECK (status = ANY (ARRAY['pending'::text, 'paid'::text, 'refunded'::text, 'expired'::text]));

ALTER TABLE public.event_purchases
  ADD COLUMN parent_purchase_id uuid REFERENCES public.event_purchases(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_event_purchases_parent ON public.event_purchases(parent_purchase_id);
COMMENT ON COLUMN public.event_purchases.parent_purchase_id IS 'Order bump: the plan order this add-on row was added to. Paid/rejected together with it.';

ALTER TABLE public.pricing_config
  ADD COLUMN live_photo_stream_price numeric NOT NULL DEFAULT 29,
  ADD COLUMN live_photo_stream_bump_price numeric NOT NULL DEFAULT 19,
  ADD COLUMN basic_lps_bundle_price numeric NOT NULL DEFAULT 69;

CREATE OR REPLACE FUNCTION public.create_addon_order(_user_id uuid, _product text, _parent uuid DEFAULT NULL)
RETURNS public.event_purchases
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  cfg public.pricing_config%ROWTYPE;
  parent_row public.event_purchases%ROWTYPE;
  taken bigint;
  early boolean;
  basic numeric;
  row_out public.event_purchases%ROWTYPE;
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() <> _user_id THEN
    RAISE EXCEPTION 'not_allowed';
  END IF;
  IF _product NOT IN ('live_photo_stream', 'live_photo_stream_bump', 'basic_lps') THEN
    RAISE EXCEPTION 'invalid product';
  END IF;

  SELECT * INTO cfg FROM public.pricing_config WHERE id = 1 FOR UPDATE;

  UPDATE public.event_purchases
  SET status = 'expired'
  WHERE status = 'pending' AND reserved_until IS NOT NULL AND reserved_until < now();

  IF _product = 'live_photo_stream' THEN
    INSERT INTO public.event_purchases (user_id, plan, amount, status, is_early_bird, reserved_until, price_set_at)
    VALUES (_user_id, 'live_photo_stream', cfg.live_photo_stream_price, 'pending', false, now() + interval '72 hours', now())
    RETURNING * INTO row_out;

  ELSIF _product = 'live_photo_stream_bump' THEN
    SELECT * INTO parent_row FROM public.event_purchases
     WHERE id = _parent AND user_id = _user_id AND status = 'pending' AND plan = 'standard';
    IF NOT FOUND THEN RAISE EXCEPTION 'invalid_parent_order'; END IF;
    INSERT INTO public.event_purchases (user_id, plan, amount, status, is_early_bird, reserved_until, price_set_at, parent_purchase_id)
    VALUES (_user_id, 'live_photo_stream', cfg.live_photo_stream_bump_price, 'pending', false, parent_row.reserved_until, now(), _parent)
    RETURNING * INTO row_out;

  ELSE
    -- Same early-bird decision as create_plan_order: the bundle contains Basic, so it holds a spot like Basic does.
    SELECT count(*) INTO taken
    FROM public.event_purchases
    WHERE is_early_bird
      AND environment = 'live'
      AND (status = 'paid' OR (status = 'pending' AND reserved_until >= now()));
    early := CASE cfg.offer_mode
      WHEN 'force_early' THEN true
      WHEN 'force_regular' THEN false
      ELSE taken < cfg.early_bird_limit
    END;
    basic := CASE WHEN early THEN cfg.standard_early ELSE cfg.standard_regular END;
    -- pricing_config wins: the bundle is never sold at or below the current Basic price.
    IF cfg.basic_lps_bundle_price <= basic THEN RAISE EXCEPTION 'bundle_unavailable'; END IF;
    INSERT INTO public.event_purchases (user_id, plan, amount, status, is_early_bird, reserved_until, price_set_at)
    VALUES (_user_id, 'basic_lps', cfg.basic_lps_bundle_price, 'pending', early, now() + interval '72 hours', now())
    RETURNING * INTO row_out;
  END IF;

  RETURN row_out;
END;
$function$;

REVOKE ALL ON FUNCTION public.create_addon_order(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_addon_order(uuid, text, uuid) TO authenticated, service_role;

CREATE TABLE public.photo_streams (
  user_id uuid PRIMARY KEY,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^lps-[0-9a-f]{32}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.photo_streams TO authenticated;
GRANT ALL ON public.photo_streams TO service_role;
ALTER TABLE public.photo_streams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads own photo stream" ON public.photo_streams
  FOR SELECT TO authenticated USING (user_id = auth.uid());