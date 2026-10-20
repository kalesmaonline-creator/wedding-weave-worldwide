ALTER TABLE public.vendor_profiles ADD COLUMN founding_partner_until date, ADD COLUMN founding_partner_awarded_at timestamptz, ADD COLUMN founding_partner_considered boolean NOT NULL DEFAULT false;
UPDATE public.vendor_profiles SET founding_partner_considered = true;
COMMENT ON COLUMN public.vendor_profiles.founding_partner_awarded_at IS 'Permanent allocation marker: expiry edits and suspensions never reopen a first-30 place.';
CREATE OR REPLACE FUNCTION public.guard_vendor_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.approved := false; NEW.founding_partner_until := NULL; NEW.founding_partner_awarded_at := NULL; NEW.founding_partner_considered := false;
  ELSE
    NEW.approved := OLD.approved; NEW.founding_partner_until := OLD.founding_partner_until; NEW.founding_partner_awarded_at := OLD.founding_partner_awarded_at; NEW.founding_partner_considered := OLD.founding_partner_considered;
  END IF;
  NEW.media_approved := true;
  RETURN NEW;
END $$;
CREATE FUNCTION public.allocate_founding_partner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.approved AND NOT NEW.founding_partner_considered THEN
    PERFORM pg_advisory_xact_lock(20261020, 30);
    NEW.founding_partner_considered := true;
    IF (SELECT count(*) FROM public.vendor_profiles WHERE founding_partner_awarded_at IS NOT NULL) < 30 THEN
      NEW.founding_partner_awarded_at := now();
      NEW.founding_partner_until := (CURRENT_DATE + interval '3 months')::date;
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER zz_allocate_founding_partner BEFORE INSERT OR UPDATE ON public.vendor_profiles FOR EACH ROW EXECUTE FUNCTION public.allocate_founding_partner();
CREATE FUNCTION public.apply_founding_booking_commission() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE expires date;
BEGIN
  IF NEW.vendor_user_id IS NOT NULL THEN
    SELECT founding_partner_until INTO expires FROM public.vendor_profiles WHERE user_id = NEW.vendor_user_id;
  END IF;
  NEW.commission_rate := CASE WHEN NEW.event_date < expires THEN 0 ELSE 0.05 END;
  RETURN NEW;
END $$;
CREATE TRIGGER apply_founding_booking_commission BEFORE INSERT ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.apply_founding_booking_commission();
REVOKE ALL ON FUNCTION public.allocate_founding_partner() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.apply_founding_booking_commission() FROM PUBLIC, anon, authenticated;