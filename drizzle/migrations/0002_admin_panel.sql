CREATE TYPE public.app_role AS ENUM ('user', 'vendor', 'admin');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), CONSTRAINT user_roles_unique UNIQUE (user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role); $$;
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT public.has_role(auth.uid(), 'admin'); $$;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE public.vendor_applications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, business_name text NOT NULL, category text NOT NULL, city text NOT NULL, description text NOT NULL, phone text, email text, website text, price_from numeric(10,2), status text NOT NULL DEFAULT 'pending', review_note text, created_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz, reviewed_by uuid,
  CONSTRAINT vendor_applications_business UNIQUE (user_id, business_name),
  CONSTRAINT vendor_applications_status CHECK (status IN ('pending','approved','rejected')),
  CONSTRAINT vendor_applications_name_len CHECK (char_length(btrim(business_name)) BETWEEN 2 AND 120),
  CONSTRAINT vendor_applications_city_len CHECK (char_length(btrim(city)) BETWEEN 1 AND 80),
  CONSTRAINT vendor_applications_description_len CHECK (char_length(btrim(description)) BETWEEN 20 AND 2000),
  CONSTRAINT vendor_applications_price CHECK (price_from IS NULL OR price_from >= 0));
CREATE INDEX vendor_applications_status_idx ON public.vendor_applications (status, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.vendor_applications TO authenticated;
GRANT ALL ON public.vendor_applications TO service_role;
ALTER TABLE public.vendor_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads own applications" ON public.vendor_applications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Owner submits a pending application" ON public.vendor_applications FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'pending');
CREATE POLICY "Owner edits until approved" ON public.vendor_applications FOR UPDATE TO authenticated USING (user_id = auth.uid() AND status <> 'approved') WITH CHECK (user_id = auth.uid() AND status IN ('pending','rejected'));
CREATE POLICY "Admins read all applications" ON public.vendor_applications FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins review applications" ON public.vendor_applications FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE OR REPLACE FUNCTION public.handle_vendor_approval() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status <> 'approved' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.user_id, 'vendor') ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER vendor_application_reviewed AFTER UPDATE ON public.vendor_applications FOR EACH ROW EXECUTE FUNCTION public.handle_vendor_approval();

CREATE TABLE public.bookings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), couple_user_id uuid, vendor_user_id uuid, couple_label text NOT NULL, vendor_name text NOT NULL, category text NOT NULL, event_date date NOT NULL, gross_amount numeric(10,2) NOT NULL, commission_rate numeric(4,3) NOT NULL DEFAULT 0.05, commission_amount numeric(12,2) GENERATED ALWAYS AS (round(gross_amount * commission_rate, 2)) STORED, currency text NOT NULL DEFAULT 'EUR', status text NOT NULL DEFAULT 'confirmed', note text, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bookings_gross CHECK (gross_amount >= 0),
  CONSTRAINT bookings_rate CHECK (commission_rate >= 0 AND commission_rate <= 1),
  CONSTRAINT bookings_status CHECK (status IN ('confirmed','cancelled','invoiced','paid')),
  CONSTRAINT bookings_couple_len CHECK (char_length(btrim(couple_label)) BETWEEN 2 AND 120),
  CONSTRAINT bookings_vendor_len CHECK (char_length(btrim(vendor_name)) BETWEEN 2 AND 120));
CREATE INDEX bookings_date_idx ON public.bookings (event_date DESC);
GRANT SELECT, INSERT, UPDATE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Parties read own bookings" ON public.bookings FOR SELECT TO authenticated USING (couple_user_id = auth.uid() OR vendor_user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admins record bookings" ON public.bookings FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid() AND public.is_admin());
CREATE POLICY "Admins update bookings" ON public.bookings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE public.event_purchases (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, plan text NOT NULL, amount numeric(10,2) NOT NULL DEFAULT 0, currency text NOT NULL DEFAULT 'EUR', status text NOT NULL DEFAULT 'paid', paid_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT event_purchases_plan CHECK (plan IN ('free','standard','premium')),
  CONSTRAINT event_purchases_amount CHECK (amount >= 0),
  CONSTRAINT event_purchases_status CHECK (status IN ('pending','paid','refunded')));
CREATE INDEX event_purchases_user_idx ON public.event_purchases (user_id, created_at DESC);
GRANT SELECT ON public.event_purchases TO authenticated;
GRANT ALL ON public.event_purchases TO service_role;
ALTER TABLE public.event_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads own purchases" ON public.event_purchases FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins read all purchases" ON public.event_purchases FOR SELECT TO authenticated USING (public.is_admin());
CREATE OR REPLACE FUNCTION public.early_bird_taken() RETURNS bigint LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT count(*)::bigint FROM public.event_purchases WHERE status = 'paid' AND amount > 0; $$;
CREATE OR REPLACE FUNCTION public.early_bird_remaining() RETURNS bigint LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT GREATEST(0, 50 - public.early_bird_taken()); $$;

CREATE TABLE public.favorite_vendors (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, vendor_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), CONSTRAINT favorite_vendors_unique UNIQUE (user_id, vendor_id));
GRANT SELECT, INSERT, DELETE ON public.favorite_vendors TO authenticated;
GRANT ALL ON public.favorite_vendors TO service_role;
ALTER TABLE public.favorite_vendors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own favorites" ON public.favorite_vendors FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users add own favorites" ON public.favorite_vendors FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users remove own favorites" ON public.favorite_vendors FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.quote_requests (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, vendor_id text NOT NULL, vendor_name text NOT NULL, kind text NOT NULL DEFAULT 'quote' CHECK (kind IN ('quote','booking')), event_date date, guests integer, message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 2000), status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent','answered','accepted','declined','closed')), reply text, offer_amount numeric(12,2), replied_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE ON public.quote_requests TO authenticated;
GRANT ALL ON public.quote_requests TO service_role;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Couples read own requests" ON public.quote_requests FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Couples create own requests" ON public.quote_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND status = 'sent' AND reply IS NULL);
CREATE POLICY "Admins answer requests" ON public.quote_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX quote_requests_user_idx ON public.quote_requests (user_id, created_at DESC);