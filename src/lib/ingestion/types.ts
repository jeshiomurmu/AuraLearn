export type IngestionSourceType = 'file' | 'url' | 'youtube' | 'text';

export interface IngestionSource {
  type: IngestionSourceType;
  file?: File;
  url?: string;
  text?: string;
  metadata?: Record<string, any>;
}

export interface IngestionProgress {
  stage: 'parsing' | 'chunking' | 'embedding' | 'storing' | 'complete' | 'error';
  message: string;
  percent: number;
  currentChunk?: number;
  totalChunks?: number;
  error?: string;
}

export interface IngestionResult {
  docId: number;
  chunkCount: number;
  embeddingsStored: number;
  cloudSynced?: boolean;
  cloudDocId?: string;
  metadata?: Record<string, any>;
}

export interface ParsedContent {
  text: string;
  metadata: {
    pageCount?: number;
    title?: string;
    author?: string;
    sourceUrl?: string;
    [key: string]: any;
  };
}

export interface IngestionCallbacks {
  onProgress?: (progress: IngestionProgress) => void;
  onError?: (error: Error) => void;
  onComplete?: (result: IngestionResult) => void;
}

export interface StorageOptions {
  storeLocally: boolean;
  storeInCloud?: boolean;
  cloudUserId?: string;
}

export interface StoredDocument {
  docId: number;
  chunkCount: number;
}

export interface StorageBackend {
  storeDocument(
    name: string,
    text: string,
    chunks: string[],
    embeddings: number[][],
    file?: Blob,
    metadata?: Record<string, any>
  ): Promise<StoredDocument>;

  isAvailable(): boolean;
}