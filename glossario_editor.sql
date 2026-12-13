-- Sostituisci OWNER_UID con lo User UID del proprietario, da Authentication → Users.
BEGIN;
ALTER TABLE public.glossario_custom ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.glossario_custom TO authenticated;

DROP POLICY IF EXISTS glossary_owner_read ON public.glossario_custom;
CREATE POLICY glossary_owner_read ON public.glossario_custom
FOR SELECT TO authenticated USING (auth.uid() = 'OWNER_UID'::uuid);

DROP POLICY IF EXISTS glossary_owner_insert ON public.glossario_custom;
DROP POLICY IF EXISTS glossary_owner_insert_guard ON public.glossario_custom;
CREATE POLICY glossary_owner_insert ON public.glossario_custom
FOR INSERT TO authenticated WITH CHECK (auth.uid() = 'OWNER_UID'::uuid);
CREATE POLICY glossary_owner_insert_guard ON public.glossario_custom AS RESTRICTIVE
FOR INSERT TO authenticated WITH CHECK (auth.uid() = 'OWNER_UID'::uuid);

DROP POLICY IF EXISTS glossary_owner_update ON public.glossario_custom;
DROP POLICY IF EXISTS glossary_owner_update_guard ON public.glossario_custom;
CREATE POLICY glossary_owner_update ON public.glossario_custom
FOR UPDATE TO authenticated USING (auth.uid() = 'OWNER_UID'::uuid)
WITH CHECK (auth.uid() = 'OWNER_UID'::uuid);
CREATE POLICY glossary_owner_update_guard ON public.glossario_custom AS RESTRICTIVE
FOR UPDATE TO authenticated USING (auth.uid() = 'OWNER_UID'::uuid)
WITH CHECK (auth.uid() = 'OWNER_UID'::uuid);

DROP POLICY IF EXISTS glossary_owner_delete ON public.glossario_custom;
DROP POLICY IF EXISTS glossary_owner_delete_guard ON public.glossario_custom;
CREATE POLICY glossary_owner_delete ON public.glossario_custom
FOR DELETE TO authenticated USING (auth.uid() = 'OWNER_UID'::uuid);
CREATE POLICY glossary_owner_delete_guard ON public.glossario_custom AS RESTRICTIVE
FOR DELETE TO authenticated USING (auth.uid() = 'OWNER_UID'::uuid);

REVOKE INSERT, UPDATE, DELETE ON public.glossario_custom FROM anon, PUBLIC;
DO $$
DECLARE sequence_name text := pg_get_serial_sequence('public.glossario_custom', 'id');
BEGIN
  IF sequence_name IS NOT NULL THEN
    EXECUTE format('GRANT USAGE ON SEQUENCE %s TO authenticated', sequence_name);
  END IF;
END $$;
COMMIT;
