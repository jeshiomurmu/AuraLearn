import Dexie, { Table } from 'dexie';
import { EMBEDDING_DIM } from '@/lib/ai/constants';

export interface Course {
    id?: number;
    name: string;
    description: string;
    createdAt: number;
}

export interface Note {
    id?: number;
    docId: number | null;
    courseId: number;
    content: string;
    updatedAt: number;
}

export interface Flashcard {
    id?: number;
    docId: number;
    question: string;
    answer: string;
    interval: number;
    repetition: number;
    easeFactor: number;
    nextReview: number;
    createdAt: number;
}

export interface UserProfile {
    id: 'current';
    preferences: {
        theme: string;
        language: string;
        difficultyLevel: string;
    };
    interests: string[];
    struggleAreas: string[];
    streak: number;
    xp: number;
    lastStudyDate: number;
    updatedAt: number;
}

export interface LocalProfile {
    id: 'current';
    localId: string;
    createdAt: number;
    lastSyncAt?: number;
    cloudUserId?: string;
    preferences: {
        autoSync: boolean;
        syncOnWifiOnly: boolean;
    };
}

export interface SyncQueueItem {
    id?: number;
    table: string;
    operation: 'insert' | 'update' | 'delete';
    payload: any;
    timestamp: number;
    retries: number;
    synced: boolean;
}

export interface DocumentMetadata {
    id?: number;
    name: string;
    uploadDate: number;
    courseId?: number | null;
    summary?: string;
    totalPages?: number;
    cloudId?: string;
    lastSyncedAt?: number;
}

export interface DocumentChunk {
    id?: number;
    docId: number;
    text: string;
    embedding: number[];
    embeddingDim: number; 
    pageNumber: number;
    cloudId?: string;     
    lastSyncedAt?: number;
}



export interface StoredFile {
    id?: number;
    docId: number;
    blob: Blob;
    mimeType: string;
}

export interface Conversation {
    id: string;
    messages: { role: string, content: string }[];
    updatedAt: number;
}

export interface KnowledgeNode {
    id: string;
    concept: string;
    masteryLevel: number;
    lastReviewed: number;
    relatedNodes: string[];
}

export interface SkillAttempt {
    id?: number;
    skillId: string;
    timestamp: number;
    isCorrect: boolean;
    responseTimeMs: number;
    inputPauses: number[];
    attemptsCount: number;
    revisionLog: { version: number, content: string, timestamp: number }[];
    confidenceScore: number;
    errorType: 'conceptual' | 'careless' | 'vocabulary' | 'none';
}

export interface Goal {
    id?: number;
    description: string;
    deadline: number;
    status: 'pending' | 'achieved' | 'abandoned';
    milestones: { id: string, title: string, isCompleted: boolean, completedAt?: number }[];
}

export class AuraDatabase extends Dexie {
    documents!: Table<DocumentMetadata>;
    chunks!: Table<DocumentChunk>;
    conversations!: Table<Conversation>;
    userProfile!: Table<UserProfile>;
    knowledgeMap!: Table<KnowledgeNode>;
    skillAttempts!: Table<SkillAttempt>;
    goals!: Table<Goal>;
    flashcards!: Table<Flashcard>;
    courses!: Table<Course>;
    notes!: Table<Note>;
    files!: Table<StoredFile>;
    localProfile!: Table<LocalProfile>;
    syncQueue!: Table<SyncQueueItem>;

    constructor() {
        super('AuraLearnDB');
        this.version(6).stores({
            documents: '++id, name, uploadDate, courseId',
            chunks: '++id, docId',
            conversations: 'id, updatedAt',
            userProfile: 'id',
            knowledgeMap: 'id, concept',
            skillAttempts: '++id, skillId',
            goals: '++id, status',
            flashcards: '++id, docId, nextReview',
            courses: '++id, name',
            notes: '++id, docId, courseId',
        });
        
        this.version(7).stores({
            files: '++id, docId',
        });
        
        this.version(8).stores({
            localProfile: 'id',
            syncQueue: '++id, table, synced, timestamp',
        });
    }
}

export const db = new AuraDatabase();