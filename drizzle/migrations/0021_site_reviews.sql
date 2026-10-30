-- Site reviews submitted by couples / guests. Admin must approve before the review appears publicly.
CREATE TABLE IF NOT EXISTS public.site_reviews (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name   text NOT NULL CHECK (char_length(trim(author_name)) >= 2),
  event_type    text NOT NULL DEFAULT 'wedding' CHECK (event_type IN ('wedding','christening','kids-party','celebration')),
  rating        smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body          text NOT NULL CHECK (char_length(trim(body)) >= 10 AND char_length(body) <= 800),
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  admin_note    text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  approved_at   timestamptz,
  ip_hash       text  -- sha256 of submitter IP for spam detection; stored only, never exposed
);

ALTER TABLE public.site_reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can read approved reviews; admins read all.
CREATE POLICY site_reviews_public_read ON public.site_reviews
  FOR SELECT USING (status = 'approved' OR (SELECT is_admin() FROM public.is_admin()));

-- Submissions are created via a SECURITY DEFINER server function (see below); direct INSERT is blocked.
CREATE POLICY site_reviews_no_direct_insert ON public.site_reviews
  FOR INSERT WITH CHECK (false);

-- Only service role can UPDATE (approve/reject) and DELETE.

-- Server function: submit a new review (called by the public submission form).
-- Rate-limit is enforced in application code; the DB function just does the insert.
CREATE OR REPLACE FUNCTION public.submit_site_review(
  _author_name  text,
  _event_type   text,
  _rating       smallint,
  _body         text,
  _ip_hash      text DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _id uuid;
BEGIN
  INSERT INTO public.site_reviews (author_name, event_type, rating, body, ip_hash)
  VALUES (trim(_author_name), _event_type, _rating, trim(_body), _ip_hash)
  RETURNING id INTO _id;
  RETURN _id;
END;
$$;

-- Allow the anon/authenticated role to EXECUTE only the submit function (not direct table INSERT).
GRANT EXECUTE ON FUNCTION public.submit_site_review TO anon, authenticated;
