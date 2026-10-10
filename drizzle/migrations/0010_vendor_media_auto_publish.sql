CREATE OR REPLACE FUNCTION public.guard_vendor_profile()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.approved := false;
  ELSE
    NEW.approved := OLD.approved;
  END IF;
  -- Photos publish automatically; admins can still remove them.
  NEW.media_approved := true;
  RETURN NEW;
END $$;
UPDATE public.vendor_profiles SET media_approved = true WHERE logo_path IS NOT NULL OR cardinality(photo_paths) > 0;