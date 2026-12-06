-- Kalesma PRO for professionals: paid manually (IRIS / bank / PayPal), activated only by an admin.
ALTER TABLE public.vendor_profiles ADD COLUMN IF NOT EXISTS pro_until timestamptz;

CREATE TABLE IF NOT EXISTS public.vendor_pro_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  vendor_id uuid NOT NULL REFERENCES public.vendor_profiles(id) ON DELETE CASCADE,
  period text NOT NULL CHECK (period IN ('month','year')),
  amount numeric(8,2) NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);
CREATE INDEX IF NOT EXISTS vendor_pro_orders_vendor_idx ON public.vendor_pro_orders (vendor_id, created_at DESC);
-- Writes only through server functions (service role); amounts are set server-side.
GRANT SELECT ON public.vendor_pro_orders TO authenticated;
GRANT ALL ON public.vendor_pro_orders TO service_role;
ALTER TABLE public.vendor_pro_orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Own or admin reads pro orders" ON public.vendor_pro_orders;
CREATE POLICY "Own or admin reads pro orders" ON public.vendor_pro_orders FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
