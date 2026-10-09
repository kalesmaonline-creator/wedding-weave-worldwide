ALTER TABLE public.wedding_guests ADD COLUMN IF NOT EXISTS table_no int;
ALTER TABLE public.wedding_guests ADD COLUMN IF NOT EXISTS checked_in boolean NOT NULL DEFAULT false;

CREATE TABLE public.wedding_timeline (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  time text NOT NULL DEFAULT '',
  title text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wedding_timeline TO authenticated;
GRANT ALL ON public.wedding_timeline TO service_role;
ALTER TABLE public.wedding_timeline ENABLE ROW LEVEL SECURITY;
CREATE POLICY "timeline_owner_all" ON public.wedding_timeline
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE TABLE public.wedding_songs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  artist text NOT NULL DEFAULT '',
  list_kind text NOT NULL DEFAULT 'play' CHECK (list_kind IN ('play','avoid')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wedding_songs TO authenticated;
GRANT ALL ON public.wedding_songs TO service_role;
ALTER TABLE public.wedding_songs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "songs_owner_all" ON public.wedding_songs
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());