import { createClient } from '@/lib/db/supabase-client';
import { getEmbedding, EMBEDDING_DIM, validateEmbeddingDimension } from './embeddings';

export async function embedText(text: string): Promise<number[]> {
  try {
    const embedding = await getEmbedding(text);
    validateEmbeddingDimension(embedding, 'embedText');
    return embedding;
  } catch (error) {
    console.error('Embedding error:', error);
    return [];
  }
}

export function chunkText(text: string, chunkSize = 800, overlap = 150): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunk = words.slice(i, i + chunkSize).join(' ');
    if (chunk.trim()) chunks.push(chunk);
  }
  return chunks;
}

export async function getRAGContext(
  userId: string,
  query: string,
  limit = 5
): Promise<string> {
  const supabase = createClient();
  const embedding = await embedText(query);

  if (!embedding || embedding.length === 0) return '';
  if (embedding.length !== EMBEDDING_DIM) {
    console.error(`RAG: Embedding dimension mismatch: got ${embedding.length}, expected ${EMBEDDING_DIM}`);
    return '';
  }

  const { data, error } = await supabase.rpc('match_document_chunks', {
    query_embedding: embedding,
    match_threshold: 0.75,
    match_count: limit,
    p_user_id: userId,
  });

  if (error || !data?.length) {
    console.error('RAG retrieval error:', error);
    return '';
  }

  return data
    .map((chunk: any, i: number) => `[Source ${i + 1}]: ${chunk.content}`)
    .join('\n\n');
}