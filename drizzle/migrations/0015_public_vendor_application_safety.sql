CREATE TABLE public.vendor_application_limits (key_hash text PRIMARY KEY, window_start timestamptz NOT NULL DEFAULT now(), attempts integer NOT NULL DEFAULT 1);
GRANT ALL ON public.vendor_application_limits TO service_role;
ALTER TABLE public.vendor_application_limits ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.consume_vendor_application_limit(_key text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  INSERT INTO public.vendor_application_limits(key_hash) VALUES (_key)
  ON CONFLICT(key_hash) DO UPDATE SET attempts = CASE WHEN vendor_application_limits.window_start < now() - interval '1 hour' THEN 1 ELSE vendor_application_limits.attempts + 1 END, window_start = CASE WHEN vendor_application_limits.window_start < now() - interval '1 hour' THEN now() ELSE vendor_application_limits.window_start END
  RETURNING attempts INTO n;
  RETURN n <= 5;
END; $$;
REVOKE ALL ON FUNCTION public.consume_vendor_application_limit(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_vendor_application_limit(text) TO service_role;
CREATE OR REPLACE FUNCTION public.handle_vendor_approval() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status <> 'approved' AND NEW.user_id IS NOT NULL THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.user_id, 'vendor') ON CONFLICT(user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END; $$;