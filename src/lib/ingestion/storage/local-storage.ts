import { db } from '@/lib/db/indexdb';
import { EMBEDDING_DIM } from '@/lib/ai/constants';
import { StoredDocument, StorageBackend } from '@/lib/ingestion/types';

export async function storeDocumentLocally(
  name: string,
  text: string,
  chunks: string[],
  embeddings: number[][],
  file?: Blob,
  metadata?: Record<string, any>
): Promise<StoredDocument> {

  if (embeddings.length !== chunks.length) {
    throw new Error('Chunks and embeddings count mismatch');
  }

  for (const embedding of embeddings) {
    if (embedding.length !== EMBEDDING_DIM) {
      throw new Error(`Invalid embedding dimension: expected ${EMBEDDING_DIM}, got ${embedding.length}`);
    }
  }

  try {

    const docId = await db.documents.add({
      name,
      uploadDate: Date.now(),
      totalPages: metadata?.pageCount || 1,
      summary: metadata?.summary || '',
      courseId: metadata?.courseId || null,
    });

    if (file) {
      await db.files.add({
        docId,
        blob: file,
        mimeType: file.type || 'application/pdf',
      });
    }

    const chunkData = chunks.map((chunkText, index) => ({
      docId,
      text: chunkText,
      embedding: embeddings[index],
      embeddingDim: EMBEDDING_DIM,
      pageNumber: Math.floor(index / 5) + 1,
    }));

    await db.chunks.bulkAdd(chunkData);

    if (metadata && Object.keys(metadata).length > 0) {

    }

    return { docId, chunkCount: chunks.length };
  } catch (error) {
    console.error('Local storage error:', error);
    throw new Error(`Failed to store document locally: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function isLocalStorageAvailable(): boolean {
  try {

    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

export const localStorageBackend: StorageBackend = {
  async storeDocument(
    name: string,
    text: string,
    chunks: string[],
    embeddings: number[][],
    file?: Blob,
    metadata?: Record<string, any>
  ): Promise<StoredDocument> {
    return storeDocumentLocally(name, text, chunks, embeddings, file, metadata);
  },

  isAvailable(): boolean {
    return isLocalStorageAvailable();
  },
};

export async function getLocalDocument(docId: number): Promise<{
  document: any;
  chunks: any[];
  file?: Blob;
} | null> {
  const document = await db.documents.get(docId);
  if (!document) return null;

  const chunks = await db.chunks.where('docId').equals(docId).toArray();
  const fileRecord = await db.files.where('docId').equals(docId).first();

  return {
    document,
    chunks,
    file: fileRecord?.blob,
  };
}

export async function deleteLocalDocument(docId: number): Promise<void> {
  await db.transaction('rw', [db.documents, db.chunks, db.files], async () => {
    await db.documents.delete(docId);
    await db.chunks.where('docId').equals(docId).delete();
    await db.files.where('docId').equals(docId).delete();
  });
}

export async function listLocalDocuments(): Promise<any[]> {
  return db.documents.orderBy('uploadDate').reverse().toArray();
}