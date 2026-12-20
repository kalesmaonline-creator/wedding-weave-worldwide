-- Default only. The existing sales_settings row is NOT changed: the live Auto-Pilot switch stays as the owner left it
-- (OFF) until she turns it on from /admin/sales-manager.
ALTER TABLE public.sales_settings ALTER COLUMN autopilot SET DEFAULT true;
