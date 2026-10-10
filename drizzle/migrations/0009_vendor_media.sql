ALTER TABLE public.vendor_profiles
  ADD COLUMN IF NOT EXISTS logo_path text,
  ADD COLUMN IF NOT EXISTS photo_paths text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS media_approved boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.guard_vendor_profile()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.approved := false;
    NEW.media_approved := false;
  ELSE
    NEW.approved := OLD.approved;
    IF NEW.logo_path IS DISTINCT FROM OLD.logo_path OR NEW.photo_paths IS DISTINCT FROM OLD.photo_paths THEN
      NEW.media_approved := false;
    ELSE
      NEW.media_approved := OLD.media_approved;
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS guard_vendor_profile ON public.vendor_profiles;
CREATE TRIGGER guard_vendor_profile BEFORE INSERT OR UPDATE ON public.vendor_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_vendor_profile();

CREATE POLICY "Vendors upload own media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'vendor-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Vendors read own media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'vendor-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Vendors delete own media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'vendor-media' AND (storage.foldername(name))[1] = auth.uid()::text);