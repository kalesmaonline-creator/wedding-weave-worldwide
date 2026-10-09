GRANT SELECT, INSERT, UPDATE ON public.event_purchases TO authenticated;
GRANT ALL ON public.event_purchases TO service_role;
CREATE POLICY "Owner requests pending IRIS payment" ON public.event_purchases FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'pending' AND paid_at IS NULL AND plan IN ('standard','premium'));
CREATE POLICY "Admins confirm purchases" ON public.event_purchases FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());