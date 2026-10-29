-- Adds the new invitation looks (soft blush, sky blue, party, sunny, gala). Only RELAXES the allowed list;
-- every existing row (navy, champagne, olive, minimal, pastel) stays valid.
ALTER TABLE public.wedding_invitations DROP CONSTRAINT IF EXISTS inv_theme_chk;
ALTER TABLE public.wedding_invitations ADD CONSTRAINT inv_theme_chk
  CHECK (theme IN ('navy','champagne','olive','minimal','pastel','blush','sky','party','sunny','gala'));
