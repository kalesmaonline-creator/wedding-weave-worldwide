CREATE OR REPLACE FUNCTION public.allocate_creator_vip(_partner_id uuid, _admin uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_code text;
BEGIN
 PERFORM pg_advisory_xact_lock(20261103,30);
 IF public.vip30_seats_left()<=0 THEN RAISE EXCEPTION 'vip30_exhausted'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.partners WHERE id=_partner_id AND status='approved') THEN RAISE EXCEPTION 'partner_not_approved'; END IF;
 LOOP
  v_code := 'VIP30-' || upper(replace(gen_random_uuid()::text,'-',''));
  EXIT WHEN NOT EXISTS (SELECT 1 FROM public.creator_vip_codes WHERE code=v_code);
 END LOOP;
 INSERT INTO public.creator_vip_codes (partner_id,code,created_by) VALUES (_partner_id,v_code,_admin);
 RETURN v_code;
END; $$;