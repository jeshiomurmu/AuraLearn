import { createClient } from '@/lib/db/supabase-client';
import { EMBEDDING_DIM } from '@/lib/ai/constants';
import { StoredDocument, StorageBackend } from '@/lib/ingestion/types';

export function isCloudStorageAvailable(): boolean {

  return typeof window !== 'undefined';
}

export async function storeDocumentInCloud(
  userId: string,
  name: string,
  chunks: string[],
  embeddings: number[][],
  metadata?: Record<string, any>
): Promise<StoredDocument> {
  if (!userId) {
    throw new Error('User ID required for cloud storage');
  }

  if (chunks.length !== embeddings.length) {
    throw new Error('Chunks and embeddings count mismatch');
  }

  for (const embedding of embeddings) {
    if (embedding.length !== EMBEDDING_DIM) {
      throw new Error(`Invalid embedding dimension: expected ${EMBEDDING_DIM}, got ${embedding.length}`);
    }
  }

  const supabase = createClient();

  try {

    const { data: document, error: docError } = await supabase
      .from('documents')
      .insert({
        user_id: userId,
        name,
        total_pages: metadata?.pageCount || 1,
        summary: metadata?.summary || null,
        course_id: metadata?.courseId || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (docError) {
      throw new Error(`Failed to create document: ${docError.message}`);
    }

    const docId = document.id;

    const chunkRecords = chunks.map((chunkText, index) => ({
      document_id: docId,
      user_id: userId,
      content: chunkText,
      embedding: embeddings[index],
      chunk_index: index,
      page_number: Math.floor(index / 5) + 1,
      created_at: new Date().toISOString(),
    }));

    const { error: chunkError } = await supabase
      .from('document_chunks')
      .insert(chunkRecords);

    if (chunkError) {

      await supabase.from('documents').delete().eq('id', docId);
      throw new Error(`Failed to store chunks: ${chunkError.message}`);
    }

    return { docId, chunkCount: chunks.length };
  } catch (error) {
    console.error('Cloud storage error:', error);
    throw new Error(`Failed to store document in cloud: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export const cloudStorageBackend: StorageBackend = {
  async storeDocument(
    name: string,
    text: string,
    chunks: string[],
    embeddings: number[][],
    file?: Blob,
    metadata?: Record<string, any>
  ): Promise<StoredDocument> {

    const userId = metadata?.userId;
    if (!userId) {
      throw new Error('Cloud storage requires userId in metadata');
    }

    return storeDocumentInCloud(userId, name, chunks, embeddings, metadata);
  },

  isAvailable(): boolean {
    return isCloudStorageAvailable();
  },
};

export async function checkCloudAccess(userId: string): Promise<boolean> {
  if (!userId) return false;

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single();

    return !error && !!data;
  } catch {
    return false;
  }
}

export async function getCloudDocuments(userId: string): Promise<any[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to fetch cloud documents:', error);
    return [];
  }

  return data || [];
}

export async function deleteCloudDocument(userId: string, docId: string): Promise<void> {
  const supabase = createClient();

  await supabase.from('document_chunks').delete().eq('document_id', docId);

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', docId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Failed to delete document: ${error.message}`);
  }
}

export async function syncDocumentToCloud(
  localDocId: number,
  userId: string,
  metadata?: Record<string, any>
): Promise<StoredDocument | null> {
  const localDoc = await import('@/lib/db/indexdb').then(m => m.db.documents.get(localDocId));
  if (!localDoc) return null;

  const chunks = await import('@/lib/db/indexdb').then(m => m.db.chunks.where('docId').equals(localDocId).toArray());
  const fileRecord = await import('@/lib/db/indexdb').then(m => m.db.files.where('docId').equals(localDocId).first());

  const chunkTexts = chunks.map(c => c.text);
  const embeddings = chunks.map(c => c.embedding);

  try {
    const result = await storeDocumentInCloud(userId, localDoc.name, chunkTexts, embeddings, {
      ...metadata,
      pageCount: localDoc.totalPages,
      summary: localDoc.summary,
    });

    await import('@/lib/db/indexdb').then(m => m.db.documents.update(localDocId, {
      cloudId: result.docId.toString(),
      lastSyncedAt: Date.now(),
    }));

    return result;
  } catch (error) {
    console.error('Sync to cloud failed:', error);
    return null;
  }
}