-- Couples' quote/booking requests. Handled by the Kalesma team (admin) so professional
-- contact details stay hidden until a booking is confirmed.
CREATE TABLE public.quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  vendor_id text NOT NULL,
  vendor_name text NOT NULL,
  kind text NOT NULL DEFAULT 'quote' CHECK (kind IN ('quote', 'booking')),
  event_date date,
  guests integer,
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 2000),
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'answered', 'accepted', 'declined', 'closed')),
  reply text,
  offer_amount numeric(12,2),
  replied_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.quote_requests TO authenticated;
GRANT ALL ON public.quote_requests TO service_role;

ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couples read own requests" ON public.quote_requests
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Couples create own requests" ON public.quote_requests
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND status = 'sent' AND reply IS NULL);
CREATE POLICY "Admins answer requests" ON public.quote_requests
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX quote_requests_user_idx ON public.quote_requests (user_id, created_at DESC);
