-- In-platform conversation between couple and professional on a quote request.
-- Contact details stay hidden until the couple accepts the offer (confirmed booking, 5% commission).
ALTER TABLE public.quote_requests DROP CONSTRAINT IF EXISTS quote_requests_status_check;
ALTER TABLE public.quote_requests ADD CONSTRAINT quote_requests_status_check
  CHECK (status IN ('sent','clarify','answered','accepted','declined','closed'));
ALTER TABLE public.quote_requests ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}'::jsonb;

DROP POLICY IF EXISTS "Vendors read own requests" ON public.quote_requests;
CREATE POLICY "Vendors read own requests" ON public.quote_requests FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.vendor_profiles vp WHERE vp.id::text = quote_requests.vendor_id AND vp.user_id = auth.uid()));

CREATE TABLE IF NOT EXISTS public.quote_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid NOT NULL REFERENCES public.quote_requests(id) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('couple','vendor','admin')),
  sender_user_id uuid NOT NULL,
  kind text NOT NULL DEFAULT 'message' CHECK (kind IN ('message','question','offer')),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  offer_amount numeric(12,2),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quote_messages_quote_idx ON public.quote_messages (quote_id, created_at);
-- Inserts happen only through server functions (service role) after ownership checks.
GRANT SELECT ON public.quote_messages TO authenticated;
GRANT ALL ON public.quote_messages TO service_role;
ALTER TABLE public.quote_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Participants read messages" ON public.quote_messages;
CREATE POLICY "Participants read messages" ON public.quote_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.quote_requests q WHERE q.id = quote_messages.quote_id AND (
    q.user_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
    OR EXISTS (SELECT 1 FROM public.vendor_profiles vp WHERE vp.id::text = q.vendor_id AND vp.user_id = auth.uid())
  )));
