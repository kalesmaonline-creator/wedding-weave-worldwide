CREATE FUNCTION public.queue_new_outreach_source() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE address text; kind text; sid text; result_status text; new_contact uuid;
BEGIN
 IF TG_TABLE_NAME='ai_leads' THEN
   IF NOT NEW.consent THEN RETURN NEW; END IF;
   address:=lower(btrim(NEW.contact)); kind:='b2c';
 ELSE
   address:=lower(btrim(NEW.email)); kind:='b2b';
 END IF;
 sid:=TG_TABLE_NAME||':'||NEW.id;
 IF address IS NULL OR length(address)>254 OR address !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' THEN
   result_status:='invalid_email';
 ELSIF EXISTS(SELECT 1 FROM public.outreach_contacts WHERE lower(email)=address AND status='unsubscribed') THEN
   result_status:='unsubscribed';
 ELSIF EXISTS(SELECT 1 FROM public.vendor_profiles WHERE lower(email)=address) OR EXISTS(SELECT 1 FROM public.partners WHERE lower(email)=address) THEN
   result_status:='known_professional';
 ELSE
   IF kind='b2c' THEN
     INSERT INTO public.outreach_contacts(type,email,name,city,event_type,consent,source)
     VALUES(kind,address,NEW.name,NEW.city,NEW.event_type,true,sid)
     ON CONFLICT (type,lower(email)) DO NOTHING RETURNING id INTO new_contact;
   ELSE
     INSERT INTO public.outreach_contacts(type,email,business_name,category,city,website,phone,consent,source)
     VALUES(kind,address,NEW.business_name,NEW.category,NEW.city,NEW.website,NEW.phone,false,sid)
     ON CONFLICT (type,lower(email)) DO NOTHING RETURNING id INTO new_contact;
   END IF;
   result_status:=CASE WHEN new_contact IS NULL THEN 'duplicate' ELSE 'queued' END;
 END IF;
 IF kind='b2c' THEN UPDATE public.ai_leads SET outreach_status=result_status WHERE id=NEW.id;
 ELSE UPDATE public.vendor_applications SET outreach_status=result_status WHERE id=NEW.id; END IF;
 RETURN NEW;
EXCEPTION WHEN OTHERS THEN
 RAISE LOG 'Outreach queue failed for source %',TG_TABLE_NAME;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.queue_new_outreach_source() FROM public,anon,authenticated;
CREATE TRIGGER queue_ai_lead_outreach AFTER INSERT ON public.ai_leads FOR EACH ROW EXECUTE FUNCTION public.queue_new_outreach_source();
CREATE TRIGGER queue_vendor_application_outreach AFTER INSERT ON public.vendor_applications FOR EACH ROW EXECUTE FUNCTION public.queue_new_outreach_source();