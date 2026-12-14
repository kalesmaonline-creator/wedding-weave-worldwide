DROP POLICY IF EXISTS "Anyone sees which printables exist" ON public.printable_files;
REVOKE SELECT ON public.printable_files FROM anon;
CREATE POLICY "Admins see printable files" ON public.printable_files FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));