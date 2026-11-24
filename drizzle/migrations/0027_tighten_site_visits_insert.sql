DROP POLICY IF EXISTS "Anyone records a visit" ON public.site_visits;
CREATE POLICY "Anyone records a valid visit" ON public.site_visits
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(landing_path) BETWEEN 1 AND 500
  AND left(landing_path, 1) = '/'
  AND (utm_source IS NULL OR char_length(utm_source) <= 200)
  AND (utm_medium IS NULL OR char_length(utm_medium) <= 200)
  AND (utm_campaign IS NULL OR char_length(utm_campaign) <= 200)
  AND (referrer_host IS NULL OR char_length(referrer_host) <= 255)
  AND created_at BETWEEN now() - interval '5 minutes' AND now() + interval '5 minutes'
);