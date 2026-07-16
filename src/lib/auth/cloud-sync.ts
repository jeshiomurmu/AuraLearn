

import { db } from '@/lib/db/indexdb';
import { createClient } from '@/lib/db/supabase-client';
import type { SyncQueueItem, DocumentMetadata, DocumentChunk, Note, Flashcard, Course } from '@/lib/db/indexdb';

export interface SyncResult {
    pushed: number;
    pulled: number;
    conflicts: number;
    errors: string[];
}

export interface SyncStatus {
    isSyncing: boolean;
    lastSyncAt: number | null;
    pendingCount: number;
    lastError: string | null;
}

export async function pushToCloud(cloudUserId: string): Promise<{ pushed: number; errors: string[] }> {
    const supabase = createClient();
    const errors: string[] = [];
    let pushed = 0;

    
    const unsyncedItems = await db.syncQueue
        .where('synced')
        .equals(0 as any)  
        .toArray();

    for (const item of unsyncedItems) {
        try {
            await pushItem(supabase, cloudUserId, item);
            await db.syncQueue.update(item.id!, { synced: true });
            pushed++;
        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Unknown error';
            errors.push(`Failed to sync ${item.table}: ${errorMsg}`);
            
            await db.syncQueue.update(item.id!, { retries: item.retries + 1 });
        }
    }

    return { pushed, errors };
}

async function pushItem(
    supabase: ReturnType<typeof createClient>,
    cloudUserId: string,
    item: SyncQueueItem
): Promise<void> {
    const { table, operation, payload } = item;

    
    const payloadWithUser = { ...payload, user_id: cloudUserId };

    switch (table) {
        case 'documents':
            await pushDocument(supabase, cloudUserId, operation, payloadWithUser);
            break;
        case 'chunks':
            await pushChunks(supabase, cloudUserId, operation, payloadWithUser);
            break;
        case 'notes':
            await pushNotes(supabase, cloudUserId, operation, payloadWithUser);
            break;
        case 'flashcards':
            await pushFlashcards(supabase, cloudUserId, operation, payloadWithUser);
            break;
        case 'courses':
            await pushCourses(supabase, cloudUserId, operation, payloadWithUser);
            break;
        default:
            console.warn(`Unknown table in sync queue: ${table}`);
    }
}

async function pushDocument(
    supabase: ReturnType<typeof createClient>,
    cloudUserId: string,
    operation: 'insert' | 'update' | 'delete',
    payload: DocumentMetadata & { user_id: string }
): Promise<void> {
    const { id, cloudId, ...data } = payload;

    if (operation === 'delete') {
        if (cloudId) {
            await supabase.from('documents').delete().eq('id', cloudId).eq('user_id', cloudUserId);
        }
        return;
    }

    if (operation === 'insert') {
        const { data: inserted, error } = await supabase
            .from('documents')
            .insert({
                ...data,
                user_id: cloudUserId,
            })
            .select('id')
            .single();

        if (error) throw error;

        
        await db.documents.update(id, { cloudId: inserted.id, lastSyncedAt: Date.now() });
    } else if (operation === 'update') {
        if (cloudId) {
            await supabase
                .from('documents')
                .update(data)
                .eq('id', cloudId)
                .eq('user_id', cloudUserId);
            await db.documents.update(id, { lastSyncedAt: Date.now() });
        }
    }
}

async function pushChunks(
    supabase: ReturnType<typeof createClient>,
    cloudUserId: string,
    operation: 'insert' | 'update' | 'delete',
    payload: DocumentChunk & { user_id: string }
): Promise<void> {
    const { id, cloudId, docId, embedding, embeddingDim, ...data } = payload;

    if (operation === 'delete') {
        if (cloudId) {
            await supabase.from('document_chunks').delete().eq('id', cloudId).eq('user_id', cloudUserId);
        }
        return;
    }

    
    const localDoc = await db.documents.get(docId);
    const cloudDocId = localDoc?.cloudId;
    if (!cloudDocId) return; 

    if (operation === 'insert') {
        const { data: inserted, error } = await supabase
            .from('document_chunks')
            .insert({
                ...data,
                document_id: cloudDocId,
                user_id: cloudUserId,
                embedding,
                embedding_dim: embeddingDim,
            })
            .select('id')
            .single();

        if (error) throw error;
        await db.chunks.update(id, { cloudId: inserted.id });
    } else if (operation === 'update' && cloudId) {
        await supabase
            .from('document_chunks')
            .update(data)
            .eq('id', cloudId)
            .eq('user_id', cloudUserId);
    }
}

async function pushNotes(
    supabase: ReturnType<typeof createClient>,
    cloudUserId: string,
    operation: 'insert' | 'update' | 'delete',
    payload: Note & { user_id: string }
): Promise<void> {
    const { id, ...data } = payload;

    if (operation === 'delete') {
        await supabase.from('notes').delete().eq('id', id).eq('user_id', cloudUserId);
        return;
    }

    if (operation === 'insert') {
        await supabase.from('notes').insert({ ...data, user_id: cloudUserId });
    } else if (operation === 'update') {
        await supabase.from('notes').update(data).eq('id', id).eq('user_id', cloudUserId);
    }
}

async function pushFlashcards(
    supabase: ReturnType<typeof createClient>,
    cloudUserId: string,
    operation: 'insert' | 'update' | 'delete',
    payload: Flashcard & { user_id: string }
): Promise<void> {
    const { id, ...data } = payload;

    if (operation === 'delete') {
        await supabase.from('flashcards').delete().eq('id', id).eq('user_id', cloudUserId);
        return;
    }

    if (operation === 'insert') {
        await supabase.from('flashcards').insert({ ...data, user_id: cloudUserId });
    } else if (operation === 'update') {
        await supabase.from('flashcards').update(data).eq('id', id).eq('user_id', cloudUserId);
    }
}

async function pushCourses(
    supabase: ReturnType<typeof createClient>,
    cloudUserId: string,
    operation: 'insert' | 'update' | 'delete',
    payload: Course & { user_id: string }
): Promise<void> {
    const { id, ...data } = payload;

    if (operation === 'delete') {
        await supabase.from('courses').delete().eq('id', id).eq('user_id', cloudUserId);
        return;
    }

    if (operation === 'insert') {
        await supabase.from('courses').insert({ ...data, user_id: cloudUserId });
    } else if (operation === 'update') {
        await supabase.from('courses').update(data).eq('id', id).eq('user_id', cloudUserId);
    }
}

export async function pullFromCloud(cloudUserId: string, lastSyncAt: number): Promise<{ pulled: number; errors: string[] }> {
    const supabase = createClient();
    const errors: string[] = [];
    let pulled = 0;

    try {
        
        const { data: documents, error: docError } = await supabase
            .from('documents')
            .select('*')
            .eq('user_id', cloudUserId)
            .gt('updated_at', new Date(lastSyncAt).toISOString());

        if (docError) throw docError;

        for (const doc of documents || []) {
            await upsertDocumentLocally(doc);
            pulled++;
        }

        
        const localDocs = await db.documents.filter(doc => doc.cloudId != null).toArray();
        const cloudDocIds = localDocs.map(d => d.cloudId).filter(Boolean) as string[];

        if (cloudDocIds.length > 0) {
            const { data: chunks, error: chunkError } = await supabase
                .from('document_chunks')
                .select('*')
                .in('document_id', cloudDocIds)
                .gt('updated_at', new Date(lastSyncAt).toISOString());

            if (chunkError) throw chunkError;

            for (const chunk of chunks || []) {
                await upsertChunkLocally(chunk);
                pulled++;
            }
        }

        
        const { data: notes, error: notesError } = await supabase
            .from('notes')
            .select('*')
            .eq('user_id', cloudUserId)
            .gt('updated_at', new Date(lastSyncAt).toISOString());

        if (notesError) throw notesError;

        for (const note of notes || []) {
            await db.notes.put({ ...note, docId: note.doc_id });
            pulled++;
        }

        
        const { data: flashcards, error: fcError } = await supabase
            .from('flashcards')
            .select('*')
            .eq('user_id', cloudUserId)
            .gt('updated_at', new Date(lastSyncAt).toISOString());

        if (fcError) throw fcError;

        for (const fc of flashcards || []) {
            await db.flashcards.put({ ...fc, docId: fc.doc_id });
            pulled++;
        }

        
        const { data: courses, error: courseError } = await supabase
            .from('courses')
            .select('*')
            .eq('user_id', cloudUserId)
            .gt('updated_at', new Date(lastSyncAt).toISOString());

        if (courseError) throw courseError;

        for (const course of courses || []) {
            await db.courses.put(course);
            pulled++;
        }

    } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        errors.push(`Pull failed: ${errorMsg}`);
    }

    return { pulled, errors };
}

async function upsertDocumentLocally(doc: any): Promise<void> {
    const existing = await db.documents.where('cloudId').equals(doc.id).first();
    const data: DocumentMetadata = {
        id: existing?.id,
        name: doc.name,
        uploadDate: new Date(doc.created_at).getTime(),
        courseId: doc.course_id,
        summary: doc.summary,
        totalPages: doc.total_pages,
        cloudId: doc.id,
        lastSyncedAt: Date.now(),
    };
    await db.documents.put(data);
}

async function upsertChunkLocally(chunk: any): Promise<void> {
    
    const localDoc = await db.documents.where('cloudId').equals(chunk.document_id).first();
    if (!localDoc) return;

    const existing = await db.chunks.where('cloudId').equals(chunk.id).first();
    const data: DocumentChunk = {
        id: existing?.id,
        docId: localDoc.id!,
        text: chunk.content,
        embedding: chunk.embedding,
        embeddingDim: chunk.embedding_dim,
        pageNumber: chunk.page_number,
    };
    await db.chunks.put(data);
}

export async function fullSync(): Promise<SyncResult> {
    const profile = await db.localProfile.get('current');
    if (!profile?.cloudUserId) {
        return { pushed: 0, pulled: 0, conflicts: 0, errors: ['Not linked to cloud identity'] };
    }

    const cloudUserId = profile.cloudUserId;
    const lastSyncAt = profile.lastSyncAt || 0;

    
    const pushResult = await pushToCloud(cloudUserId);

    
    const pullResult = await pullFromCloud(cloudUserId, lastSyncAt);

    
    await db.localProfile.update('current', { lastSyncAt: Date.now() });

    return {
        pushed: pushResult.pushed,
        pulled: pullResult.pulled,
        conflicts: 0, 
        errors: [...pushResult.errors, ...pullResult.errors],
    };
}

export async function queueSync(
    table: string,
    operation: 'insert' | 'update' | 'delete',
    payload: any
): Promise<void> {
    const profile = await db.localProfile.get('current');
    if (!profile?.cloudUserId) return; 

    await db.syncQueue.add({
        table,
        operation,
        payload,
        timestamp: Date.now(),
        retries: 0,
        synced: false,
    });
}

export async function getSyncStatus(): Promise<SyncStatus> {
    const profile = await db.localProfile.get('current');
    const pendingCount = await db.syncQueue.where('synced').equals(0 as any).count();
    const lastSyncAt = profile?.lastSyncAt || null;

    return {
        isSyncing: false, 
        lastSyncAt,
        pendingCount,
        lastError: null, 
    };
}

export async function clearSyncQueue(): Promise<void> {
    await db.syncQueue.clear();
}