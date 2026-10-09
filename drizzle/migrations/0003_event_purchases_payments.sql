ALTER TABLE public.event_purchases
  ADD COLUMN IF NOT EXISTS environment text NOT NULL DEFAULT 'live',
  ADD COLUMN IF NOT EXISTS price_id text,
  ADD COLUMN IF NOT EXISTS paddle_transaction_id text UNIQUE;
GRANT ALL ON public.event_purchases TO service_role;
CREATE OR REPLACE FUNCTION public.early_bird_taken()
 RETURNS bigint LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT count(*)::bigint FROM public.event_purchases WHERE status = 'paid' AND amount > 0 AND environment = 'live'; $$;