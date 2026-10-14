DROP POLICY IF EXISTS "Anyone can read guestbook wishes" ON public.guestbook_entries;
REVOKE SELECT ON public.guestbook_entries FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_guestbook_entries(_event_slug text)
RETURNS TABLE (id uuid, author_name text, message text, photo_path text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT g.id, g.author_name, g.message, g.photo_path, g.created_at
  FROM public.guestbook_entries g
  WHERE _event_slug IS NOT NULL AND char_length(_event_slug) BETWEEN 1 AND 120
    AND g.event_slug = _event_slug
  ORDER BY g.created_at DESC
  LIMIT 100
$$;
REVOKE ALL ON FUNCTION public.get_guestbook_entries(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_guestbook_entries(text) TO anon, authenticated;