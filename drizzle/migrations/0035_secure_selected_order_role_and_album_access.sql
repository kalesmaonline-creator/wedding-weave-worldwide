CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
 AND (coalesce(auth.role(), '') = 'service_role' OR _user_id = (select auth.uid()) OR EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = (select auth.uid()) AND role = 'admin'));
$$;
CREATE OR REPLACE FUNCTION public.create_plan_order(_user_id uuid, _plan text)
RETURNS public.event_purchases LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cfg public.pricing_config%ROWTYPE; taken bigint; early boolean; price numeric; row_out public.event_purchases%ROWTYPE;
BEGIN
 IF coalesce(auth.role(), '') <> 'service_role' AND ((select auth.uid()) IS NULL OR _user_id IS DISTINCT FROM (select auth.uid())) THEN RAISE EXCEPTION 'not_allowed'; END IF;
 IF _plan NOT IN ('standard','premium') THEN RAISE EXCEPTION 'invalid plan'; END IF;
 SELECT * INTO cfg FROM public.pricing_config WHERE id=1 FOR UPDATE;
 UPDATE public.event_purchases SET status='expired' WHERE status='pending' AND reserved_until IS NOT NULL AND reserved_until<now();
 SELECT count(*) INTO taken FROM public.event_purchases WHERE is_early_bird AND environment='live' AND (status='paid' OR (status='pending' AND reserved_until>=now()));
 early := CASE cfg.offer_mode WHEN 'force_early' THEN true WHEN 'force_regular' THEN false ELSE taken<cfg.early_bird_limit END;
 price := CASE WHEN _plan='premium' AND early THEN cfg.premium_early WHEN _plan='premium' THEN cfg.premium_regular WHEN early THEN cfg.standard_early ELSE cfg.standard_regular END;
 INSERT INTO public.event_purchases (user_id,plan,amount,status,is_early_bird,reserved_until,price_set_at) VALUES (_user_id,_plan,price,'pending',early,now()+interval '72 hours',now()) RETURNING * INTO row_out;
 RETURN row_out;
END; $$;
REVOKE EXECUTE ON FUNCTION public.create_plan_order(uuid,text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.create_plan_order(uuid,text) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.photo_stream_is_active(_slug text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS (SELECT 1 FROM public.photo_streams s WHERE s.slug=_slug AND (EXISTS (SELECT 1 FROM public.event_purchases p WHERE p.user_id=s.user_id AND p.status='paid' AND p.plan IN ('premium','live_photo_stream','basic_lps')) OR EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id=s.user_id AND r.role='admin')));
$$;
REVOKE EXECUTE ON FUNCTION public.photo_stream_is_active(text) FROM public;
GRANT EXECUTE ON FUNCTION public.photo_stream_is_active(text) TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.get_guestbook_entries(_event_slug text)
RETURNS TABLE(id uuid,author_name text,message text,photo_path text,created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT g.id,g.author_name,g.message,g.photo_path,g.created_at FROM public.guestbook_entries g
 WHERE _event_slug IS NOT NULL AND char_length(_event_slug) BETWEEN 1 AND 120 AND g.event_slug=_event_slug
 AND (_event_slug NOT LIKE 'lps-%' OR public.photo_stream_is_active(_event_slug))
 ORDER BY g.created_at DESC LIMIT 100;
$$;
ALTER POLICY "Anyone can add a guestbook wish" ON public.guestbook_entries WITH CHECK (
 char_length(event_slug) BETWEEN 1 AND 120 AND char_length(author_name) BETWEEN 1 AND 100 AND char_length(message) BETWEEN 1 AND 1000
 AND (photo_path IS NULL OR (split_part(photo_path,'/',1)=event_slug AND photo_path ~ '^[A-Za-z0-9_-]{1,80}/[0-9a-fA-F-]{36}\.[A-Za-z0-9]{1,5}$'))
 AND (event_slug NOT LIKE 'lps-%' OR public.photo_stream_is_active(event_slug))
);