CREATE TABLE public.ai_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact text NOT NULL,
  event_type text,
  event_date text,
  city text,
  notes text,
  consent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.ai_leads TO anon, authenticated;
GRANT SELECT ON public.ai_leads TO authenticated;
GRANT ALL ON public.ai_leads TO service_role;
ALTER TABLE public.ai_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone submits a consented lead" ON public.ai_leads FOR INSERT TO anon, authenticated
WITH CHECK (consent = true AND char_length(name) BETWEEN 1 AND 100 AND char_length(contact) BETWEEN 3 AND 150
 AND coalesce(char_length(event_type),0) <= 60 AND coalesce(char_length(event_date),0) <= 40
 AND coalesce(char_length(city),0) <= 80 AND coalesce(char_length(notes),0) <= 2000);
CREATE POLICY "Admins read leads" ON public.ai_leads FOR SELECT TO authenticated USING (public.is_admin());