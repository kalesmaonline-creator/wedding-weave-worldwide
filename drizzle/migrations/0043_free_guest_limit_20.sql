CREATE OR REPLACE FUNCTION public.mark_guest_limit_reached()
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  n bigint;
  at timestamptz;
BEGIN
  IF uid IS NULL THEN RETURN NULL; END IF;
  SELECT count(*) INTO n FROM public.wedding_guests WHERE user_id = uid;
  IF n >= 20 THEN
    INSERT INTO public.coupon_unlocks (user_id, code)
    SELECT uid, c.code FROM public.coupons c WHERE c.unlock_trigger = 'guest_limit'
    ON CONFLICT DO NOTHING;
  END IF;
  SELECT min(u.unlocked_at) INTO at FROM public.coupon_unlocks u
    JOIN public.coupons c ON c.code = u.code
    WHERE u.user_id = uid AND c.unlock_trigger = 'guest_limit';
  RETURN at;
END $$;
REVOKE ALL ON FUNCTION public.mark_guest_limit_reached() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_guest_limit_reached() TO authenticated;