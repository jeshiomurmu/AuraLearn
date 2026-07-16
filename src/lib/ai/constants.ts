

export const EMBEDDING_DIM = 384;
export const EMBEDDING_MODEL = 'all-MiniLM-L6-v2';
export const EMBEDDING_MODEL_ID = '/models/all-MiniLM-L6-v2';

export const CHUNK_SIZE = 800;
export const CHUNK_OVERLAP = 150;

export const DEFAULT_TOP_K = 5;
export const DEFAULT_SIMILARITY_THRESHOLD = 0.75;

export function validateEmbeddingDimension(embedding: number[], context: string = 'embedding'): void {
  if (embedding.length !== EMBEDDING_DIM) {
    throw new Error(
      `EmbeddingDimensionError: Expected ${EMBEDDING_DIM} dimensions for ${context}, got ${embedding.length}. ` +
      `Ensure ${EMBEDDING_MODEL} is used consistently across local and server pipelines.`
    );
  }
}

export function isValidEmbedding(embedding: unknown): embedding is number[] {
  return Array.isArray(embedding) && embedding.length === EMBEDDING_DIM && embedding.every(n => typeof n === 'number');
}