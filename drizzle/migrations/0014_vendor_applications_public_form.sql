ALTER TABLE public.vendor_applications ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'account';
ALTER TABLE public.vendor_applications ADD COLUMN IF NOT EXISTS instagram text;
COMMENT ON COLUMN public.vendor_applications.source IS 'account = submitted by a signed-in user; public = submitted via the public form without an account';