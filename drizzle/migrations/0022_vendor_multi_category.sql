-- Migration 0022: multi-category support for vendor profiles
-- Adds a categories text[] column alongside the existing category text column.
-- The old column is kept for backwards-compatibility with existing rows and
-- the admin vendor portal that still writes it; new code reads categories[].
-- A backfill copies the old single value into the new array for existing rows.

ALTER TABLE public.vendor_profiles
  ADD COLUMN IF NOT EXISTS categories text[] NOT NULL DEFAULT '{}';

-- Backfill: copy the existing single category into the new array (skip empty strings)
UPDATE public.vendor_profiles
  SET categories = ARRAY[category]
  WHERE category IS NOT NULL AND category <> '' AND categories = '{}';

-- Index for efficient "has any of these categories" queries (GIN index on array)
CREATE INDEX IF NOT EXISTS vendor_profiles_categories_gin
  ON public.vendor_profiles USING GIN (categories);

COMMENT ON COLUMN public.vendor_profiles.categories IS
  'One or more category slugs/labels. Supersedes the single-value category column for display and filtering.';
