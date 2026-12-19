ALTER TABLE public.wedding_invitations ADD COLUMN created_at timestamptz;
ALTER TABLE public.wedding_invitations ALTER COLUMN created_at SET DEFAULT now();

CREATE TABLE public.sales_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  autopilot boolean NOT NULL DEFAULT false,
  daily_cap integer NOT NULL DEFAULT 30 CHECK (daily_cap BETWEEN 0 AND 200),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
GRANT SELECT ON public.sales_settings TO authenticated;
GRANT ALL ON public.sales_settings TO service_role;
ALTER TABLE public.sales_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read sales settings" ON public.sales_settings FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
INSERT INTO public.sales_settings (id) VALUES (true);

CREATE TABLE public.sales_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL CHECK (kind IN ('couple','vendor_welcome','b2b_proposal','reward','quick_reply','settings')),
  trigger text,
  dedupe_key text UNIQUE,
  user_id uuid,
  recipient_email text,
  recipient_name text,
  subject text,
  body text,
  status text NOT NULL CHECK (status IN ('draft','sending','queued','sent','sent_manually','skipped','failed','dismissed','done')),
  reason text,
  approved_at timestamptz,
  sent_at timestamptz,
  provider_id text,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX sales_logs_created_idx ON public.sales_logs (created_at DESC);
CREATE INDEX sales_logs_status_idx ON public.sales_logs (status, created_at);
CREATE INDEX sales_logs_recipient_idx ON public.sales_logs (recipient_email, sent_at);
GRANT SELECT ON public.sales_logs TO authenticated;
GRANT ALL ON public.sales_logs TO service_role;
ALTER TABLE public.sales_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read sales logs" ON public.sales_logs FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.sales_b2b_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  category text,
  city text,
  stage text NOT NULL DEFAULT 'new' CHECK (stage IN ('new','proposal_sent','active','vip_featured')),
  vendor_profile_id uuid UNIQUE,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sales_b2b_contacts_stage_idx ON public.sales_b2b_contacts (stage, created_at DESC);
GRANT SELECT ON public.sales_b2b_contacts TO authenticated;
GRANT ALL ON public.sales_b2b_contacts TO service_role;
ALTER TABLE public.sales_b2b_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read b2b contacts" ON public.sales_b2b_contacts FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
INSERT INTO public.sales_b2b_contacts (business_name, category, city, stage, vendor_profile_id)
  SELECT business_name, category, city, CASE WHEN pro_until > now() THEN 'vip_featured' ELSE 'active' END, id
  FROM public.vendor_profiles;

CREATE FUNCTION public.sales_couple_signals()
RETURNS TABLE(user_id uuid, email text, full_name text, guest_count integer, invitation_at timestamptz, invitation_names text, pending_order boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.id, lower(p.email), p.full_name, coalesce(g.n, 0)::integer, coalesce(i.created_at, i.updated_at), i.names,
    EXISTS (SELECT 1 FROM event_purchases e WHERE e.user_id = p.id AND e.status = 'pending' AND e.environment = 'live')
  FROM profiles p
  LEFT JOIN wedding_invitations i ON i.user_id = p.id AND btrim(i.names) <> ''
  LEFT JOIN (SELECT wg.user_id, count(*) AS n FROM wedding_guests wg GROUP BY wg.user_id) g ON g.user_id = p.id
  WHERE p.email IS NOT NULL
    AND (i.user_id IS NOT NULL OR coalesce(g.n, 0) >= 16)
    AND NOT EXISTS (SELECT 1 FROM event_purchases e WHERE e.user_id = p.id AND e.status = 'paid' AND e.environment = 'live')
    AND NOT EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id = p.id AND r.role IN ('admin','vendor'))
$$;
REVOKE ALL ON FUNCTION public.sales_couple_signals() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sales_couple_signals() TO service_role;