-- ============================================================
-- 006_unify_embedding_dimensions.sql
-- ============================================================
-- Unifies server-side RAG schema to 384-dim to match local-first MiniLM.
--
-- Background:
--   * 001_initial declared document_chunks.embedding as vector(1536) (OpenAI ada-002)
--   * 004_fix_rag_dimensions changed to vector(768) for Gemini text-embedding-004
--   * Local-first (IndexedDB) uses MiniLM all-MiniLM-L6-v2 = 384 dimensions
--   * This migration aligns server to 384-dim for consistency across pipelines
--
-- NOTE: The document_chunks table is currently empty in production, so
-- dropping/recreating the embedding column is non-destructive to data.
-- If data exists, a backfill strategy would be needed.

-- 1) Dimension fix: drop and recreate embedding column at 384 dims
ALTER TABLE public.document_chunks DROP COLUMN IF EXISTS embedding;
ALTER TABLE public.document_chunks ADD COLUMN embedding vector(384);

-- 2) Recreate the matcher at 384 dims with text user_id.
--    Drop any old signatures first to avoid ambiguous overload.
DROP FUNCTION IF EXISTS match_document_chunks(vector, float, int, uuid);
DROP FUNCTION IF EXISTS match_document_chunks(vector, float, int, text);
DROP FUNCTION IF EXISTS match_document_chunks(vector(768), float, int, text);

CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding vector(384),
  match_threshold float,
  match_count int,
  p_user_id text
)
RETURNS TABLE (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
LANGUAGE sql STABLE
AS $$
  SELECT
    dc.id,
    dc.content,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) AS similarity
  FROM public.document_chunks dc
  WHERE dc.user_id = p_user_id
    AND 1 - (dc.embedding <=> query_embedding) > match_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
$$;

-- 3) Add index for vector similarity search (if not exists)
--    HNSW index for fast ANN search on 384-dim vectors
CREATE INDEX IF NOT EXISTS document_chunks_embedding_idx
  ON public.document_chunks
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

-- 4) Add comment for documentation
COMMENT ON COLUMN public.document_chunks.embedding IS '384-dim embedding from all-MiniLM-L6-v2 (matches local-first pipeline)';
COMMENT ON FUNCTION match_document_chunks(vector(384), float, int, text) IS 'Vector similarity search for 384-dim MiniLM embeddings';