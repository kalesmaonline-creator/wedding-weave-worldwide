CREATE TABLE public.guestbook_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_slug text NOT NULL,
  author_name text NOT NULL,
  message text NOT NULL,
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT guestbook_slug_len CHECK (char_length(event_slug) BETWEEN 1 AND 80),
  CONSTRAINT guestbook_name_len CHECK (char_length(btrim(author_name)) BETWEEN 1 AND 100),
  CONSTRAINT guestbook_msg_len CHECK (char_length(btrim(message)) BETWEEN 1 AND 1000),
  CONSTRAINT guestbook_photo_len CHECK (photo_path IS NULL OR char_length(photo_path) <= 300)
);
CREATE INDEX guestbook_entries_event_idx ON public.guestbook_entries (event_slug, created_at DESC);

GRANT SELECT, INSERT ON public.guestbook_entries TO anon, authenticated;
GRANT ALL ON public.guestbook_entries TO service_role;
ALTER TABLE public.guestbook_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read guestbook wishes" ON public.guestbook_entries
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can add a guestbook wish" ON public.guestbook_entries
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Anyone can view guestbook photos" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'guestbook-photos');
CREATE POLICY "Anyone can upload guestbook photos" ON storage.objects
  FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'guestbook-photos');
