-- Saved (favorite) professionals per couple.
CREATE TABLE public.favorite_vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  vendor_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT favorite_vendors_unique UNIQUE (user_id, vendor_id)
);

GRANT SELECT, INSERT, DELETE ON public.favorite_vendors TO authenticated;
GRANT ALL ON public.favorite_vendors TO service_role;

ALTER TABLE public.favorite_vendors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own favorites" ON public.favorite_vendors
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users add own favorites" ON public.favorite_vendors
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users remove own favorites" ON public.favorite_vendors
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Platform owner account receives the admin role.
INSERT INTO public.user_roles (user_id, role)
VALUES ('c0c03e89-5550-40a9-ab35-59abf1d82ec9', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
VALUES ('47b54a5f-6d13-451a-8b8d-23fd3296884d', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;
