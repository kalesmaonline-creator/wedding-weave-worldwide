-- Migration 0023: Pre-approved vendor record for Θέασις Κτήμα Αξίου
-- The application is already reviewed and approved.
-- When info@axioutheasis.gr creates an account, the admin panel can link
-- the existing approved application → vendor profile is created automatically.
--
-- categories[] uses the canonical Kalesma category labels (Greek) for both columns.

-- vendor_applications uses a single `category text` column (migration 0022 added
-- `categories text[]` only to vendor_profiles, not vendor_applications).
-- When the owner links their account and gets a vendor_profile, the admin can set
-- categories = ARRAY['Κτήματα / Venue', 'Catering'] on the profile directly.
INSERT INTO public.vendor_applications (
  user_id,
  source,
  status,
  business_name,
  category,
  city,
  description,
  email,
  reviewed_at
)
VALUES (
  NULL,
  'public',
  'approved',
  'Θέασις Κτήμα Αξίου',
  'Κτήματα / Venue',
  'Αξιός, Θεσσαλονίκη',
  'Πολυτελές κτήμα δεξιώσεων στον Αξιό Θεσσαλονίκης. Διαθέτει εσωτερικό και εξωτερικό χώρο με πλήρη catering, εξαιρετική κουζίνα και αδιάσπαστη θέα. Ιδανικό για γάμους, βαπτίσεις και εταιρικές εκδηλώσεις.',
  'info@axioutheasis.gr',
  now()
)
ON CONFLICT DO NOTHING;
