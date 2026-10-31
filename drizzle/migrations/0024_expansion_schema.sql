-- Migration 0024: kalesma expansion schema
-- Additive only — does not break existing data.

-- 1) Leads table (discount popup + vendor inquiries via Make.com)
CREATE TABLE IF NOT EXISTS public.leads (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  source      text        NOT NULL,
  email       text        NOT NULL,
  name        text,
  phone       text,
  categories  text[]      DEFAULT '{}',
  region      text,
  event_date  date,
  meta        jsonb       DEFAULT '{}',
  created_at  timestamptz DEFAULT now()
);
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
-- Only the service role (edge function) may insert; no public read.

-- 2) Event extras for 48h reminders, themes, accent colour, travel info
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS event_starts_at     timestamptz;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS reminder_48h_sent_at timestamptz;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS accent_color        text DEFAULT '#D4AF37';
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS theme_id            text;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS palette_id          text;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS default_lang        text DEFAULT 'el';
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS region              text;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS travel_info         jsonb DEFAULT '{}';

-- 3) View used by Make.com hourly scenario for 48h reminders
CREATE OR REPLACE VIEW public.events_due_48h AS
SELECT *
FROM   public.events
WHERE  event_starts_at BETWEEN now() + INTERVAL '47 hours'
                           AND now() + INTERVAL '49 hours'
  AND  reminder_48h_sent_at IS NULL;
