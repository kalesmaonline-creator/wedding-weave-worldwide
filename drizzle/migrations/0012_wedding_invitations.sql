CREATE TABLE public.wedding_invitations (
  user_id uuid PRIMARY KEY,
  names text NOT NULL DEFAULT '',
  event_date date,
  event_time text,
  ceremony text,
  reception text,
  message text,
  rsvp_deadline date,
  theme text NOT NULL DEFAULT 'navy',
  photo text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT inv_theme_chk CHECK (theme IN ('navy','champagne','olive','minimal','pastel')),
  CONSTRAINT inv_photo_len CHECK (photo IS NULL OR char_length(photo) <= 900000)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wedding_invitations TO authenticated;
GRANT ALL ON public.wedding_invitations TO service_role;
ALTER TABLE public.wedding_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Couples manage own invitation" ON public.wedding_invitations FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());