CREATE TABLE public.printable_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product text NOT NULL CHECK (product IN ('planner','guestbook','bundle')),
  amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'EUR',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','refunded')),
  immediate_access_consent boolean NOT NULL CHECK (immediate_access_consent),
  consent_at timestamptz NOT NULL DEFAULT now(),
  consent_lang text NOT NULL DEFAULT 'en',
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_printable_orders_user ON public.printable_orders (user_id, created_at DESC);
GRANT SELECT, UPDATE ON public.printable_orders TO authenticated;
ALTER TABLE public.printable_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or admin read printable orders" ON public.printable_orders FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update printable orders" ON public.printable_orders FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.printable_files (
  product text PRIMARY KEY CHECK (product IN ('planner','guestbook')),
  storage_path text NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.printable_files TO anon, authenticated;
GRANT INSERT, UPDATE ON public.printable_files TO authenticated;
ALTER TABLE public.printable_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone sees which printables exist" ON public.printable_files FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins add printable files" ON public.printable_files FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins replace printable files" ON public.printable_files FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

-- Server-side prices; the buyer is always the caller.
CREATE OR REPLACE FUNCTION public.create_printable_order(_product text, _consent boolean, _lang text)
RETURNS public.printable_orders LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _amount numeric; _row public.printable_orders;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not_signed_in'; END IF;
  IF _consent IS NOT TRUE THEN RAISE EXCEPTION 'consent_required'; END IF;
  _amount := CASE _product WHEN 'planner' THEN 7 WHEN 'guestbook' THEN 6 WHEN 'bundle' THEN 11 ELSE NULL END;
  IF _amount IS NULL THEN RAISE EXCEPTION 'invalid_product'; END IF;
  IF (_product IN ('planner','bundle') AND NOT EXISTS (SELECT 1 FROM printable_files WHERE product = 'planner'))
     OR (_product IN ('guestbook','bundle') AND NOT EXISTS (SELECT 1 FROM printable_files WHERE product = 'guestbook')) THEN
    RAISE EXCEPTION 'file_unavailable';
  END IF;
  INSERT INTO printable_orders (user_id, product, amount, immediate_access_consent, consent_lang)
  VALUES (_uid, _product, _amount, true, CASE WHEN _lang IN ('el','en','it') THEN _lang ELSE 'en' END)
  RETURNING * INTO _row;
  RETURN _row;
END $$;
REVOKE EXECUTE ON FUNCTION public.create_printable_order(text, boolean, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_printable_order(text, boolean, text) TO authenticated;

CREATE POLICY "Admins upload printables" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'printables' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins replace printables" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'printables' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read printables" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'printables' AND (select public.has_role((select auth.uid()), 'admin')));