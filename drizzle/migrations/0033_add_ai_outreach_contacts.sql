CREATE TABLE public.outreach_contacts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 type text NOT NULL CHECK (type IN ('b2c','b2b')),
 name text, business_name text, category text, city text, event_type text,
 email text NOT NULL, website text, phone text, source text,
 consent boolean DEFAULT false,
 status text DEFAULT 'new' CHECK (status IN ('new','drafted','email_sent','failed','unsubscribed')),
 ai_email_subject text, ai_email_content text, ai_invitation_draft text,
 email_sent_at timestamptz, error text,
 unsubscribe_token uuid NOT NULL DEFAULT gen_random_uuid(),
 created_at timestamptz DEFAULT now()
);
CREATE UNIQUE INDEX outreach_contacts_type_email_idx ON public.outreach_contacts(type, lower(email));
CREATE UNIQUE INDEX outreach_contacts_unsubscribe_token_idx ON public.outreach_contacts(unsubscribe_token);
CREATE INDEX outreach_contacts_email_idx ON public.outreach_contacts(lower(email));
CREATE INDEX outreach_contacts_sent_idx ON public.outreach_contacts(type, email_sent_at DESC) WHERE email_sent_at IS NOT NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.outreach_contacts TO authenticated;
GRANT ALL ON public.outreach_contacts TO service_role;
REVOKE ALL ON public.outreach_contacts FROM anon;
ALTER TABLE public.outreach_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY outreach_admin_select ON public.outreach_contacts FOR SELECT TO authenticated USING ((select public.is_admin()));
CREATE POLICY outreach_admin_insert ON public.outreach_contacts FOR INSERT TO authenticated WITH CHECK ((select public.is_admin()));
CREATE POLICY outreach_admin_update ON public.outreach_contacts FOR UPDATE TO authenticated USING ((select public.is_admin())) WITH CHECK ((select public.is_admin()));
CREATE POLICY outreach_admin_delete ON public.outreach_contacts FOR DELETE TO authenticated USING ((select public.is_admin()));
ALTER TABLE public.ai_leads ADD COLUMN ai_email_content text, ADD COLUMN email_sent_at timestamptz, ADD COLUMN outreach_status text;
ALTER TABLE public.vendor_applications ADD COLUMN ai_email_content text, ADD COLUMN email_sent_at timestamptz, ADD COLUMN outreach_status text;
CREATE TABLE public.outreach_runtime_state (
 id boolean PRIMARY KEY DEFAULT true CHECK (id), lease_id uuid, lease_until timestamptz,
 paused_reason text, paused_at timestamptz
);
GRANT SELECT ON public.outreach_runtime_state TO authenticated;
GRANT ALL ON public.outreach_runtime_state TO service_role;
REVOKE ALL ON public.outreach_runtime_state FROM anon;
ALTER TABLE public.outreach_runtime_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY outreach_runtime_admin_read ON public.outreach_runtime_state FOR SELECT TO authenticated USING ((select public.is_admin()));
INSERT INTO public.outreach_runtime_state(id) VALUES (true);
CREATE FUNCTION public.claim_outreach_execution(_lease uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 UPDATE public.outreach_runtime_state SET lease_id=_lease, lease_until=now()+interval '2 minutes'
 WHERE id AND paused_reason IS NULL AND (lease_until IS NULL OR lease_until < now());
 RETURN FOUND;
END $$;
CREATE FUNCTION public.release_outreach_execution(_lease uuid, _pause text DEFAULT NULL) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
 UPDATE public.outreach_runtime_state SET lease_id=NULL, lease_until=NULL,
 paused_reason=coalesce(_pause,paused_reason), paused_at=CASE WHEN _pause IS NOT NULL THEN now() ELSE paused_at END
 WHERE id AND lease_id=_lease;
$$;
REVOKE ALL ON FUNCTION public.claim_outreach_execution(uuid), public.release_outreach_execution(uuid,text) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_outreach_execution(uuid), public.release_outreach_execution(uuid,text) TO service_role;
CREATE FUNCTION public.protect_outreach_source_fields() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF current_user IN ('postgres','service_role') THEN RETURN NEW; END IF;
 IF auth.uid() IS NOT NULL AND (select public.is_admin()) THEN RETURN NEW; END IF;
 IF TG_OP='INSERT' THEN NEW.ai_email_content:=NULL; NEW.email_sent_at:=NULL; NEW.outreach_status:=NULL;
 ELSE NEW.ai_email_content:=OLD.ai_email_content; NEW.email_sent_at:=OLD.email_sent_at; NEW.outreach_status:=OLD.outreach_status; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER protect_ai_lead_outreach BEFORE INSERT OR UPDATE ON public.ai_leads FOR EACH ROW EXECUTE FUNCTION public.protect_outreach_source_fields();
CREATE TRIGGER protect_vendor_application_outreach BEFORE INSERT OR UPDATE ON public.vendor_applications FOR EACH ROW EXECUTE FUNCTION public.protect_outreach_source_fields();
REVOKE ALL ON FUNCTION public.protect_outreach_source_fields() FROM public,anon;