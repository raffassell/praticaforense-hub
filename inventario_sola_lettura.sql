-- Inventario delle tabelle dell'Hub. Non legge righe degli utenti e non cambia i permessi.
SELECT c.relname AS tabella, c.relrowsecurity AS rls_attiva, c.relforcerowsecurity AS rls_forzata
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname IN ('udienze', 'massime', 'glossario_custom')
ORDER BY 1;

SELECT tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('udienze', 'massime', 'glossario_custom')
ORDER BY tablename, policyname;

SELECT table_name, grantee, privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'public' AND table_name IN ('udienze', 'massime', 'glossario_custom')
ORDER BY table_name, grantee, privilege_type;

SELECT table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name IN ('udienze', 'massime', 'glossario_custom')
ORDER BY table_name, ordinal_position;
