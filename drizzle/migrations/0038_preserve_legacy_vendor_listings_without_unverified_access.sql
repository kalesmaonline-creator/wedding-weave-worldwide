CREATE OR REPLACE FUNCTION public.guard_vendor_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $function$
BEGIN
 IF auth.role() = 'service_role' OR (auth.role() IS NULL AND auth.uid() IS NULL) OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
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
UPDATE public.vendor_profiles v SET application_id = (SELECT a.id FROM public.vendor_applications a WHERE a.user_id=v.user_id AND a.source='public' AND a.status='approved' ORDER BY (a.reviewed_by IS NOT NULL) DESC,a.created_at DESC LIMIT 1) WHERE v.application_id IS NULL AND EXISTS(SELECT 1 FROM public.vendor_applications a WHERE a.user_id=v.user_id AND a.source='public' AND a.status='approved');
WITH targets AS MATERIALIZED (SELECT v.id,v.user_id,v.application_id FROM public.vendor_profiles v JOIN auth.users u ON u.id=v.user_id WHERE v.application_id IS NOT NULL AND u.email_confirmed_at IS NULL),
 detach_applications AS (UPDATE public.vendor_applications a SET user_id=NULL FROM targets t WHERE a.user_id=t.user_id AND a.source='public' RETURNING a.id),
 detach_profiles AS (UPDATE public.vendor_profiles v SET user_id=NULL,published_at=COALESCE(v.published_at,now()) FROM targets t WHERE v.id=t.id RETURNING v.id)
DELETE FROM public.user_roles r USING targets t WHERE r.user_id=t.user_id AND r.role='vendor';