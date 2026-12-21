-- 1 + 3: linking a listing to an account (and the vendor role) requires an administrator-approved application.
CREATE OR REPLACE FUNCTION public.claim_published_vendor(_user_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE verified_email text; app public.vendor_applications; profile_id uuid;
BEGIN
 IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Forbidden'; END IF;
 SELECT email INTO verified_email FROM auth.users WHERE id=_user_id AND email_confirmed_at IS NOT NULL;
 IF verified_email IS NULL THEN RETURN false; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_user_id::text,0));
 IF EXISTS(SELECT 1 FROM public.vendor_profiles WHERE user_id=_user_id) THEN RETURN true; END IF;
 SELECT * INTO app FROM public.vendor_applications WHERE user_id IS NULL AND status = 'approved' AND reviewed_by IS NOT NULL AND lower(btrim(email))=lower(btrim(verified_email)) ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
 IF app.id IS NULL THEN RETURN false; END IF;
 SELECT id INTO profile_id FROM public.vendor_profiles WHERE application_id=app.id AND user_id IS NULL AND approved FOR UPDATE;
 IF profile_id IS NULL THEN RETURN false; END IF;
 UPDATE public.vendor_profiles SET user_id=_user_id,updated_at=now() WHERE id=profile_id AND user_id IS NULL;
 UPDATE public.vendor_applications SET user_id=_user_id WHERE id=app.id AND user_id IS NULL;
 INSERT INTO public.user_roles(user_id,role) VALUES (_user_id,'vendor') ON CONFLICT(user_id,role) DO NOTHING;
 RETURN true;
END $function$;

-- 2 + 5: a vendor may only list media stored under their own folder, and can never set paid placement.
CREATE OR REPLACE FUNCTION public.guard_vendor_profile()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); prefix text; old_logo text; old_photos text[];
BEGIN
 IF auth.role() = 'service_role' OR (auth.role() IS NULL AND uid IS NULL) OR public.has_role(uid, 'admin') THEN RETURN NEW; END IF;
 IF TG_OP = 'INSERT' THEN
  NEW.approved := false; NEW.published_at := NULL; NEW.application_id := NULL; NEW.pro_until := NULL;
  NEW.founding_partner_until := NULL; NEW.founding_partner_awarded_at := NULL; NEW.founding_partner_considered := false;
  old_logo := NULL; old_photos := '{}';
 ELSE
  NEW.user_id := OLD.user_id; NEW.application_id := OLD.application_id; NEW.published_at := OLD.published_at;
  NEW.approved := OLD.approved; NEW.pro_until := OLD.pro_until;
  NEW.founding_partner_until := OLD.founding_partner_until; NEW.founding_partner_awarded_at := OLD.founding_partner_awarded_at; NEW.founding_partner_considered := OLD.founding_partner_considered;
  old_logo := OLD.logo_path; old_photos := coalesce(OLD.photo_paths, '{}');
 END IF;
 prefix := uid::text || '/';
 IF NEW.logo_path IS NOT NULL AND NEW.logo_path IS DISTINCT FROM old_logo
    AND (uid IS NULL OR NOT starts_with(NEW.logo_path, prefix) OR position('..' in NEW.logo_path) > 0) THEN
  RAISE EXCEPTION 'invalid_media_path';
 END IF;
 IF EXISTS (
  SELECT 1 FROM unnest(coalesce(NEW.photo_paths, '{}'::text[])) AS p
  WHERE NOT (p = ANY(old_photos)) AND (uid IS NULL OR NOT starts_with(p, prefix) OR position('..' in p) > 0)
 ) THEN
  RAISE EXCEPTION 'invalid_media_path';
 END IF;
 NEW.media_approved := true;
 RETURN NEW;
END $function$;

-- 4: buyers can no longer insert an order with an amount of their choice; orders are priced by create_plan_order / create_addon_order.
DROP POLICY IF EXISTS "Owner requests pending IRIS payment" ON public.event_purchases;
CREATE POLICY "Admins record purchases" ON public.event_purchases FOR INSERT TO authenticated
  WITH CHECK ((select public.is_admin()));