ALTER TABLE public.partner_orders DROP CONSTRAINT IF EXISTS partner_orders_payment_method_check;
ALTER TABLE public.partner_orders ADD CONSTRAINT partner_orders_payment_method_check CHECK (payment_method IN ('IRIS', 'Bank Transfer', 'PayPal'));

GRANT ALL ON public.partner_accounts, public.partner_orders, public.partner_credit_uses TO service_role;

CREATE INDEX IF NOT EXISTS partner_orders_user_id_idx ON public.partner_orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS partner_credit_uses_partner_idx ON public.partner_credit_uses (partner_user_id, used_at DESC);
CREATE INDEX IF NOT EXISTS partner_credit_uses_client_idx ON public.partner_credit_uses (client_user_id);