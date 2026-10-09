-- Guestbook photos stay in a PRIVATE bucket: no public/anon SELECT policy.
-- Photos are served only through a validated server route.
DROP POLICY IF EXISTS "Anyone can view guestbook photos" ON storage.objects;

-- Uploads stay open to guests (anonymous wish-writers by design) but are
-- locked to the app's exact path shape: <event>/<uuid>.<ext>
DROP POLICY IF EXISTS "Anyone can upload guestbook photos" ON storage.objects;
CREATE POLICY "Anyone can upload guestbook photos"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'guestbook-photos'
    AND name ~ '^[A-Za-z0-9_-]{1,80}/[0-9a-fA-F-]{36}\.[A-Za-z0-9]{1,5}$'
  );

-- Wishes: still public submissions by design, but with the same
-- length limits the form enforces, so junk payloads are rejected.
DROP POLICY IF EXISTS "Anyone can add a guestbook wish" ON public.guestbook_entries;
CREATE POLICY "Anyone can add a guestbook wish"
  ON public.guestbook_entries FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(event_slug) BETWEEN 1 AND 120
    AND char_length(author_name) BETWEEN 1 AND 100
    AND char_length(message) BETWEEN 1 AND 1000
  );
