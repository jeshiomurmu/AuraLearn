-- ============================================================
-- 005_userid_uuid_to_text.sql
-- ============================================================
-- Completes the Clerk migration started in 003.
--
-- 003 changed profiles.id from uuid -> text (for Clerk ids like "user_xxx") and
-- dropped profiles CASCADE, but left every CHILD table's user-reference column
-- typed uuid with auth.uid()-based RLS. That is internally inconsistent: a Clerk
-- text id can neither be stored in a uuid column nor matched by auth.uid().
--
-- This migration converts every user-reference column to text and removes the
-- dead auth.uid() RLS. API routes now authorize via the service-role bridge in
-- src/lib/auth/get-user.ts (getAuthedContext), which scopes queries by the Clerk
-- user id explicitly — so RLS is no longer the ownership boundary.
--
-- Written dynamically so it targets the real schema (no hand-typed table list to
-- drift or typo) and is safe to re-run: on a second pass there are no uuid
-- columns or auth.uid() policies left to change.
--
-- All affected tables are empty in practice (the app never persisted through the
-- broken auth path), so the uuid::text casts are trivial.

do $$
declare
  r record;
begin
  -- 1) Drop any remaining FKs that point at public.profiles. (003's CASCADE drop
  --    already removed most; this clears stragglers so the type change succeeds.)
  for r in
    select conrelid::regclass as tbl, conname
    from pg_constraint
    where confrelid = 'public.profiles'::regclass
      and contype = 'f'
  loop
    execute format('alter table %s drop constraint %I', r.tbl, r.conname);
  end loop;

  -- 2) Convert every user-reference column from uuid -> text.
  for r in
    select table_schema, table_name, column_name
    from information_schema.columns
    where table_schema = 'public'
      and data_type = 'uuid'
      and column_name in ('user_id', 'teacher_id', 'student_id', 'created_by', 'winner_id')
  loop
    execute format(
      'alter table %I.%I alter column %I type text using %I::text',
      r.table_schema, r.table_name, r.column_name, r.column_name
    );
  end loop;

  -- 3) Drop the RLS policies that depend on auth.uid() (they compare a uuid
  --    function to a now-text column and can never match a Clerk id). RLS stays
  --    ENABLED on these tables, so anon/authenticated clients are denied by
  --    default; the service-role bridge legitimately bypasses RLS.
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and (coalesce(qual, '') like '%auth.uid()%'
           or coalesce(with_check, '') like '%auth.uid()%')
  loop
    execute format('drop policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;
