-- Professionals' phone and email must not be readable through the public API.
-- Contact details are released only after a couple accepts an offer (server-side, service role).
REVOKE SELECT ON public.vendor_profiles FROM anon, authenticated;
DO $$
DECLARE cols text;
BEGIN
  SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position) INTO cols
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'vendor_profiles' AND column_name NOT IN ('phone', 'email');
  EXECUTE format('GRANT SELECT (%s) ON public.vendor_profiles TO anon, authenticated', cols);
END $$;
