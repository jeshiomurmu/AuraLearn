-- ============================================================
-- 004_fix_rag_dimensions.sql
-- ============================================================
-- Fixes the server-side RAG schema so it is internally consistent.
--
-- Background (audit finding #3):
--   * 001_initial declared document_chunks.embedding as vector(1536)
--     (OpenAI ada-002 size), but the server embedder (lib/ai/rag.ts) uses
--     Gemini `text-embedding-004`, which returns 768 dimensions. A 768-dim
--     vector cannot be stored in / compared against a vector(1536) column,
--     so match_document_chunks would error.
--   * 003_fix_profiles_id changed profiles.id from uuid -> text (for Clerk
--     ids) and dropped the profiles table CASCADE, which removed the FK from
--     document_chunks.user_id but left that column typed uuid — inconsistent
--     with the now-text profiles.id.
--
-- NOTE: In the local-first architecture, primary RAG runs in the browser
-- (IndexedDB + MiniLM 384-dim, JS cosine — see lib/ai/rag-pipeline.ts) and
-- does NOT use this table. This migration makes the *server* fallback path
-- correct if/when it is used; the table is currently empty so all changes
-- below are non-destructive to data.

-- 1) Dimension fix: table is empty, so hard-reset the column to 768 dims.
alter table public.document_chunks drop column if exists embedding;
alter table public.document_chunks add column embedding vector(768);

-- 2) user_id: uuid -> text to match the Clerk-text profiles.id from 003.
alter table public.document_chunks
  alter column user_id type text using user_id::text;

-- Re-link the FK that 003's CASCADE drop removed (profiles.id is text now).
do $$
begin
  alter table public.document_chunks
    add constraint document_chunks_user_id_fkey
    foreign key (user_id) references public.profiles(id) on delete cascade;
exception
  when duplicate_object then null;
end $$;

-- 3) Recreate the matcher at 768 dims with a text user id. Drop both possible
--    old signatures first so there is no ambiguous overload.
drop function if exists match_document_chunks(vector, float, int, uuid);
drop function if exists match_document_chunks(vector, float, int, text);

create or replace function match_document_chunks(
  query_embedding vector(768),
  match_threshold float,
  match_count int,
  p_user_id text
)
returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    dc.id,
    dc.content,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) as similarity
  from public.document_chunks dc
  where dc.user_id = p_user_id
    and 1 - (dc.embedding <=> query_embedding) > match_threshold
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;
