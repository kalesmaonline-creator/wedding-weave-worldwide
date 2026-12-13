ALTER TABLE public.vendor_profiles ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.vendor_profiles ADD COLUMN application_id uuid REFERENCES public.vendor_applications(id), ADD COLUMN published_at timestamptz;
CREATE UNIQUE INDEX vendor_profiles_application_id_key ON public.vendor_profiles(application_id);
GRANT SELECT (published_at) ON public.vendor_profiles TO anon, authenticated;
DROP POLICY "public sees approved vendor profiles" ON public.vendor_profiles;
CREATE POLICY "public sees published vendor profiles" ON public.vendor_profiles FOR SELECT TO anon, authenticated USING (approved OR published_at IS NOT NULL);
CREATE OR REPLACE FUNCTION public.guard_vendor_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $function$
BEGIN
 IF auth.role() = 'service_role' OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
 IF TG_OP = 'INSERT' THEN
  NEW.approved := false; NEW.published_at := NULL; NEW.application_id := NULL;
  NEW.founding_partner_until := NULL; NEW.founding_partner_awarded_at := NULL; NEW.founding_partner_considered := false;
 ELSE
  NEW.user_id := OLD.user_id; NEW.application_id := OLD.application_id; NEW.published_at := OLD.published_at;
  NEW.approved := OLD.approved; NEW.founding_partner_until := OLD.founding_partner_until; NEW.founding_partner_awarded_at := OLD.founding_partner_awarded_at; NEW.founding_partner_considered := OLD.founding_partner_considered;
 END IF;
 NEW.media_approved := true;
 RETURN NEW;
END $function$;
CREATE OR REPLACE FUNCTION public.claim_published_vendor(_user_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $function$
DECLARE verified_email text; app public.vendor_applications; profile_id uuid;
BEGIN
 IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Forbidden'; END IF;
 SELECT email INTO verified_email FROM auth.users WHERE id=_user_id AND email_confirmed_at IS NOT NULL;
 IF verified_email IS NULL THEN RETURN false; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_user_id::text,0));
 IF EXISTS(SELECT 1 FROM public.vendor_profiles WHERE user_id=_user_id) THEN RETURN true; END IF;
 SELECT * INTO app FROM public.vendor_applications WHERE user_id IS NULL AND status <> 'rejected' AND lower(btrim(email))=lower(btrim(verified_email)) ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
 IF app.id IS NULL THEN RETURN false; END IF;
 SELECT id INTO profile_id FROM public.vendor_profiles WHERE application_id=app.id AND user_id IS NULL AND (approved OR published_at IS NOT NULL) FOR UPDATE;
 IF profile_id IS NULL THEN RETURN false; END IF;
 UPDATE public.vendor_profiles SET user_id=_user_id,updated_at=now() WHERE id=profile_id AND user_id IS NULL;
 UPDATE public.vendor_applications SET user_id=_user_id WHERE id=app.id AND user_id IS NULL;
 INSERT INTO public.user_roles(user_id,role) VALUES (_user_id,'vendor') ON CONFLICT(user_id,role) DO NOTHING;
 RETURN true;
END $function$;
REVOKE ALL ON FUNCTION public.claim_published_vendor(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_published_vendor(uuid) TO service_role;