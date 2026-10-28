-- Dynamic early-bird pricing: configurable prices, atomic spot reservation, 72h pending holds.
-- All prices and the early-bird limit live here; no price is hardcoded in app copy.

CREATE TABLE public.pricing_config (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  early_bird_limit integer NOT NULL DEFAULT 50 CHECK (early_bird_limit >= 0),
  standard_early numeric NOT NULL DEFAULT 59 CHECK (standard_early >= 0),
  standard_regular numeric NOT NULL DEFAULT 99 CHECK (standard_regular >= 0),
  premium_early numeric NOT NULL DEFAULT 119 CHECK (premium_early >= 0),
  premium_regular numeric NOT NULL DEFAULT 199 CHECK (premium_regular >= 0),
  -- auto: early bird while spots remain; force_early: manual extension; force_regular: manual close.
  offer_mode text NOT NULL DEFAULT 'auto' CHECK (offer_mode IN ('auto', 'force_early', 'force_regular')),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

INSERT INTO public.pricing_config (id) VALUES (1);

GRANT SELECT ON public.pricing_config TO anon, authenticated;
GRANT ALL ON public.pricing_config TO service_role;

ALTER TABLE public.pricing_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone reads pricing"
  ON public.pricing_config FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Admins update pricing"
  ON public.pricing_config FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Each order stores the price it locked, whether early bird applied, and how long the spot is held.
ALTER TABLE public.event_purchases
  ADD COLUMN is_early_bird boolean NOT NULL DEFAULT false,
  ADD COLUMN reserved_until timestamp with time zone,
  ADD COLUMN price_set_at timestamp with time zone;

-- Every paid order so far was sold at early-bird prices, so it holds an early-bird spot.
UPDATE public.event_purchases
SET is_early_bird = true, price_set_at = COALESCE(paid_at, created_at)
WHERE status = 'paid' AND amount > 0 AND environment = 'live';

-- Atomic order creation: locks the config row so two simultaneous payments can never pass the limit.
CREATE OR REPLACE FUNCTION public.create_plan_order(_user_id uuid, _plan text)
RETURNS public.event_purchases
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  cfg public.pricing_config%ROWTYPE;
  taken bigint;
  early boolean;
  price numeric;
  row_out public.event_purchases%ROWTYPE;
BEGIN
  IF _plan NOT IN ('standard', 'premium') THEN
    RAISE EXCEPTION 'invalid plan';
  END IF;

  SELECT * INTO cfg FROM public.pricing_config WHERE id = 1 FOR UPDATE;

  -- Lazily expire stale 72h reservations so their spots free up.
  UPDATE public.event_purchases
  SET status = 'expired'
  WHERE status = 'pending' AND reserved_until IS NOT NULL AND reserved_until < now();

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

  price := CASE
    WHEN _plan = 'premium' AND early THEN cfg.premium_early
    WHEN _plan = 'premium' THEN cfg.premium_regular
    WHEN early THEN cfg.standard_early
    ELSE cfg.standard_regular
  END;

  INSERT INTO public.event_purchases (user_id, plan, amount, status, is_early_bird, reserved_until, price_set_at)
  VALUES (_user_id, _plan, price, 'pending', early, now() + interval '72 hours', now())
  RETURNING * INTO row_out;

  RETURN row_out;
END;
$function$;

-- Spots consumed: paid early-bird orders plus unexpired pending reservations (free signups never count).
CREATE OR REPLACE FUNCTION public.early_bird_taken()
RETURNS bigint
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT count(*)::bigint FROM public.event_purchases
  WHERE is_early_bird
    AND environment = 'live'
    AND (status = 'paid' OR (status = 'pending' AND (reserved_until IS NULL OR reserved_until >= now())));
$function$;

CREATE OR REPLACE FUNCTION public.early_bird_remaining()
RETURNS bigint
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT CASE cfg.offer_mode
    WHEN 'force_regular' THEN 0
    WHEN 'force_early' THEN GREATEST(1, cfg.early_bird_limit - public.early_bird_taken())
    ELSE GREATEST(0, cfg.early_bird_limit - public.early_bird_taken())
  END
  FROM public.pricing_config cfg
  WHERE cfg.id = 1;
$function$;
