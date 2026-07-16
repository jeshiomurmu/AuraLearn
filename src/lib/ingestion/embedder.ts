import { getEmbedding, EMBEDDING_DIM, validateEmbeddingDimension } from '@/lib/ai/embeddings';

export async function embedChunks(
  chunks: string[],
  onProgress?: (current: number, total: number) => void
): Promise<number[][]> {
  const embeddings: number[][] = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    try {
      const embedding = await getEmbedding(chunk);

      validateEmbeddingDimension(embedding, `chunk ${i + 1}/${chunks.length}`);

      embeddings.push(embedding);
      onProgress?.(i + 1, chunks.length);
    } catch (error) {
      console.error(`Failed to embed chunk ${i + 1}:`, error);
      throw new Error(`Embedding failed for chunk ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  return embeddings;
}

export async function embedText(text: string): Promise<number[]> {
  const embedding = await getEmbedding(text);
  validateEmbeddingDimension(embedding, 'embedText');
  return embedding;
}

export function validateEmbeddings(embeddings: number[][]): void {
  for (let i = 0; i < embeddings.length; i++) {
    if (embeddings[i].length !== EMBEDDING_DIM) {
      throw new Error(
        `Embedding dimension mismatch at index ${i}: expected ${EMBEDDING_DIM}, got ${embeddings[i].length}`
      );
    }
  }
}

export async function embedBatch(
  texts: string[],
  batchSize: number = 10,
  onProgress?: (current: number, total: number) => void
): Promise<number[][]> {
  const embeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const batchEmbeddings = await embedChunks(batch, (current, total) => {
      onProgress?.(i + current, texts.length);
    });
    embeddings.push(...batchEmbeddings);
  }

  return embeddings;
}