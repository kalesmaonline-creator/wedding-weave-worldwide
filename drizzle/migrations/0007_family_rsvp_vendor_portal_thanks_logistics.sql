-- 0007: family RSVP companions, thank-you tracking, vendor portal profiles, per-couple logistics.

-- Family RSVP: names of +1s / children the guest brings (one per line).
ALTER TABLE public.wedding_guests ADD COLUMN IF NOT EXISTS companions text;

-- Thank-you notes after the wedding: per-guest "thanked" flag.
ALTER TABLE public.wedding_guests ADD COLUMN IF NOT EXISTS thanked boolean NOT NULL DEFAULT false;

-- Vendor portal: public profile owned by the approved professional.
CREATE TABLE IF NOT EXISTS public.vendor_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  business_name text NOT NULL,
  category text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  phone text,
  email text,
  website text,
  price_from numeric,
  packages text,
  portfolio_url text,
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Per-couple hotels / shuttle / discount code shown on their RSVP page.
CREATE TABLE IF NOT EXISTS public.wedding_logistics (
  user_id uuid PRIMARY KEY,
  hotels text,
  shuttle text,
  discount_code text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.vendor_profiles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.vendor_profiles TO authenticated;
GRANT ALL ON public.vendor_profiles TO service_role;
GRANT SELECT, INSERT, UPDATE ON public.wedding_logistics TO authenticated;
GRANT ALL ON public.wedding_logistics TO service_role;

ALTER TABLE public.vendor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wedding_logistics ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "vendor owner manages profile" ON public.vendor_profiles;
CREATE POLICY "vendor owner manages profile" ON public.vendor_profiles
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "public sees approved vendor profiles" ON public.vendor_profiles;
CREATE POLICY "public sees approved vendor profiles" ON public.vendor_profiles
  FOR SELECT TO anon, authenticated
  USING (approved = true);

DROP POLICY IF EXISTS "couples manage own logistics" ON public.wedding_logistics;
CREATE POLICY "couples manage own logistics" ON public.wedding_logistics
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
