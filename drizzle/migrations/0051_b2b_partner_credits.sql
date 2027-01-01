-- B2B reseller / partner credit system.
-- Credits live in their own table (NOT profiles): users can update their own
-- profiles row, so credits there could be self-granted.

CREATE TABLE IF NOT EXISTS public.partner_accounts (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_partner boolean NOT NULL DEFAULT false,
  premium_credits integer NOT NULL DEFAULT 0 CHECK (premium_credits >= 0),
  partner_brand_name text CHECK (partner_brand_name IS NULL OR char_length(partner_brand_name) <= 80),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.partner_accounts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.partner_accounts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.partner_accounts TO authenticated;
DROP POLICY IF EXISTS "Partners read own account" ON public.partner_accounts;
CREATE POLICY "Partners read own account" ON public.partner_accounts
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE TABLE IF NOT EXISTS public.partner_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  package_name text NOT NULL,
  credits_amount integer NOT NULL CHECK (credits_amount > 0),
  total_price numeric(10,2) NOT NULL CHECK (total_price > 0),
  company_name text NOT NULL,
  afm text NOT NULL,
  doy text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('IRIS', 'Bank Transfer')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved')),
  created_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  approved_by uuid
);
ALTER TABLE public.partner_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.partner_orders FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.partner_orders TO authenticated;
DROP POLICY IF EXISTS "Read own or admin partner orders" ON public.partner_orders;
CREATE POLICY "Read own or admin partner orders" ON public.partner_orders
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());
-- Orders are inserted only by the server (price and credits come from the server-side package list).

CREATE TABLE IF NOT EXISTS public.partner_credit_uses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_email text,
  purchase_id uuid,
  used_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.partner_credit_uses ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.partner_credit_uses FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.partner_credit_uses TO authenticated;
DROP POLICY IF EXISTS "Partners read own credit uses" ON public.partner_credit_uses;
CREATE POLICY "Partners read own credit uses" ON public.partner_credit_uses
  FOR SELECT TO authenticated USING (auth.uid() = partner_user_id OR public.is_admin());

-- Admin approval: marks the order approved and adds the credits, once.
CREATE OR REPLACE FUNCTION public.approve_partner_order(_order_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  o public.partner_orders%ROWTYPE;
  new_balance integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  SELECT * INTO o FROM public.partner_orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORDER_NOT_FOUND'; END IF;
  IF o.status <> 'pending' THEN RAISE EXCEPTION 'ORDER_ALREADY_APPROVED'; END IF;
  UPDATE public.partner_orders SET status = 'approved', approved_at = now(), approved_by = auth.uid() WHERE id = o.id;
  INSERT INTO public.partner_accounts (user_id, is_partner, premium_credits)
  VALUES (o.user_id, true, o.credits_amount)
  ON CONFLICT (user_id) DO UPDATE
    SET is_partner = true,
        premium_credits = public.partner_accounts.premium_credits + EXCLUDED.premium_credits,
        updated_at = now()
  RETURNING premium_credits INTO new_balance;
  RETURN new_balance;
END;
$$;
REVOKE ALL ON FUNCTION public.approve_partner_order(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_partner_order(uuid) TO authenticated;

-- Partner spends 1 credit to unlock Premium on a client's account (found by email).
-- One generic error for "no such account" and "already Premium" so emails cannot be probed.
CREATE OR REPLACE FUNCTION public.use_partner_credit(_client_email text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  me uuid := auth.uid();
  acct public.partner_accounts%ROWTYPE;
  client uuid;
  purchase uuid;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  SELECT * INTO acct FROM public.partner_accounts WHERE user_id = me FOR UPDATE;
  IF NOT FOUND OR NOT acct.is_partner THEN RAISE EXCEPTION 'NOT_A_PARTNER'; END IF;
  IF acct.premium_credits <= 0 THEN RAISE EXCEPTION 'NO_CREDITS'; END IF;
  SELECT id INTO client FROM public.profiles
    WHERE lower(email) = lower(btrim(_client_email)) LIMIT 1;
  IF client IS NULL OR EXISTS (
    SELECT 1 FROM public.event_purchases
    WHERE user_id = client AND status = 'paid' AND environment = 'live' AND plan = 'premium'
  ) THEN
    RAISE EXCEPTION 'CLIENT_UNAVAILABLE';
  END IF;
  UPDATE public.partner_accounts SET premium_credits = premium_credits - 1, updated_at = now() WHERE user_id = me;
  INSERT INTO public.event_purchases (user_id, plan, amount, currency, status, paid_at, environment, price_id, coupon_code)
  VALUES (client, 'premium', 0, 'EUR', 'paid', now(), 'live', 'partner_credit', 'PARTNER_CREDIT')
  RETURNING id INTO purchase;
  INSERT INTO public.partner_credit_uses (partner_user_id, client_user_id, client_email, purchase_id)
  VALUES (me, client, lower(btrim(_client_email)), purchase);
  RETURN client;
END;
$$;
REVOKE ALL ON FUNCTION public.use_partner_credit(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.use_partner_credit(text) TO authenticated;

-- White-label brand name; partners only. Empty text hides the footer branding completely.
CREATE OR REPLACE FUNCTION public.set_partner_brand(_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  UPDATE public.partner_accounts
    SET partner_brand_name = NULLIF(left(btrim(coalesce(_name, '')), 80), ''), updated_at = now()
    WHERE user_id = auth.uid() AND is_partner;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_A_PARTNER'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.set_partner_brand(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_partner_brand(text) TO authenticated;
