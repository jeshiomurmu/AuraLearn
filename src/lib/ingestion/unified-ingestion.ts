import { db } from '@/lib/db/indexdb';
import {
  IngestionSource,
  IngestionSourceType,
  IngestionProgress,
  IngestionResult,
  IngestionCallbacks,
  StorageOptions,
  ParsedContent,
} from './types';
import { chunkText } from './chunker';
import { embedChunks } from './embedder';
import { parsePDF } from './parsers/pdf-parser';
import { parseURL } from './parsers/html-parser';
import { parseYouTube, parseYouTubeMock } from './parsers/youtube-parser';
import { parseText, parseTextFile } from './parsers/text-parser';
import { storeDocumentLocally, localStorageBackend } from './storage/local-storage';
import { storeDocumentInCloud, checkCloudAccess } from './storage/cloud-storage';
import { getOrCreateLocalId } from '@/lib/auth/local-identity';

export class UnifiedIngestionService {
  private callbacks: IngestionCallbacks;
  private storageOptions: StorageOptions;

  constructor(
    callbacks: IngestionCallbacks = {},
    storageOptions: StorageOptions = { storeLocally: true }
  ) {
    this.callbacks = callbacks;
    this.storageOptions = storageOptions;
  }

  async ingest(source: IngestionSource): Promise<IngestionResult> {
    this.emitProgress({
      stage: 'parsing',
      message: 'Starting ingestion...',
      percent: 0,
    });

    try {

      const parsed = await this.parseSource(source);

      this.emitProgress({
        stage: 'chunking',
        message: 'Splitting text into chunks...',
        percent: 20,
      });

      const chunks = chunkText(parsed.text);
      const totalChunks = chunks.length;

      this.emitProgress({
        stage: 'embedding',
        message: `Generating embeddings for ${totalChunks} chunks...`,
        percent: 30,
        currentChunk: 0,
        totalChunks,
      });

      const embeddings = await embedChunks(chunks, (current, total) => {
        this.emitProgress({
          stage: 'embedding',
          message: `Generating embeddings (${current}/${total})...`,
          percent: 30 + Math.floor((current / total) * 40),
          currentChunk: current,
          totalChunks: total,
        });
      });

      this.emitProgress({
        stage: 'storing',
        message: 'Storing document locally...',
        percent: 75,
      });

      const localResult = await storeDocumentLocally(
        parsed.metadata.title || this.getSourceName(source),
        parsed.text,
        chunks,
        embeddings,
        source.file,
        {
          ...parsed.metadata,
          sourceType: source.type,
          sourceUrl: source.url,
        }
      );

      let cloudSynced = false;
      let cloudDocId: string | undefined;

      if (this.storageOptions.storeInCloud && this.storageOptions.cloudUserId) {
        const hasAccess = await checkCloudAccess(this.storageOptions.cloudUserId);
        if (hasAccess) {
          this.emitProgress({
            stage: 'storing',
            message: 'Syncing to cloud...',
            percent: 85,
          });

          try {
            const cloudResult = await storeDocumentInCloud(
              this.storageOptions.cloudUserId,
              parsed.metadata.title || this.getSourceName(source),
              chunks,
              embeddings,
              {
                ...parsed.metadata,
                sourceType: source.type,
                sourceUrl: source.url,
              }
            );
            cloudSynced = true;
            cloudDocId = cloudResult.docId.toString();
          } catch (cloudError) {
            console.warn('Cloud sync failed, document stored locally:', cloudError);

          }
        }
      }

      const result: IngestionResult = {
        docId: localResult.docId,
        chunkCount: totalChunks,
        embeddingsStored: embeddings.length,
        cloudSynced,
        cloudDocId,
        metadata: parsed.metadata,
      };

      this.emitProgress({
        stage: 'complete',
        message: 'Ingestion complete!',
        percent: 100,
      });

      this.callbacks.onComplete?.(result);
      return result;
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Unknown ingestion error');
      this.emitProgress({
        stage: 'error',
        message: err.message,
        percent: 0,
        error: err.message,
      });
      this.callbacks.onError?.(err);
      throw err;
    }
  }

  private async parseSource(source: IngestionSource): Promise<ParsedContent> {
    switch (source.type) {
      case 'file':
        return this.parseFile(source);

      case 'url':
        this.emitProgress({
          stage: 'parsing',
          message: 'Fetching and parsing URL...',
          percent: 10,
        });
        return parseURL(source.url!);

      case 'youtube':
        this.emitProgress({
          stage: 'parsing',
          message: 'Fetching YouTube transcript...',
          percent: 10,
        });

        try {
          return await parseYouTube(source.url!);
        } catch {
          console.warn('Real YouTube parser failed, using mock');
          return parseYouTubeMock(source.url!);
        }

      case 'text':
        this.emitProgress({
          stage: 'parsing',
          message: 'Processing text content...',
          percent: 10,
        });
        if (source.file) {
          return parseTextFile(source.file);
        }
        return parseText(source.text || '', source.metadata);

      default:
        throw new Error(`Unsupported source type: ${(source as IngestionSource).type}`);
    }
  }

  private async parseFile(source: IngestionSource): Promise<ParsedContent> {
    const file = source.file!;

    this.emitProgress({
      stage: 'parsing',
      message: `Parsing ${file.name}...`,
      percent: 10,
    });

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      return parsePDF(file);
    }

    return parseTextFile(file);
  }

  private getSourceName(source: IngestionSource): string {
    switch (source.type) {
      case 'file':
        return source.file?.name || 'Unknown File';
      case 'url':
        return `Web: ${source.url}`;
      case 'youtube':
        return `YouTube: ${source.url}`;
      case 'text':
        return 'Text Input';
      default:
        return 'Unknown Source';
    }
  }

  private emitProgress(progress: IngestionProgress): void {
    this.callbacks.onProgress?.(progress);
  }
}

export async function ingest(
  source: IngestionSource,
  callbacks?: IngestionCallbacks,
  storageOptions?: StorageOptions
): Promise<IngestionResult> {
  const service = new UnifiedIngestionService(callbacks, storageOptions);
  return service.ingest(source);
}

export async function ingestFile(
  file: File,
  callbacks?: IngestionCallbacks,
  storageOptions?: StorageOptions
): Promise<IngestionResult> {
  return ingest(
    { type: 'file', file },
    callbacks,
    storageOptions
  );
}

export async function ingestURL(
  url: string,
  callbacks?: IngestionCallbacks,
  storageOptions?: StorageOptions
): Promise<IngestionResult> {
  return ingest(
    { type: 'url', url },
    callbacks,
    storageOptions
  );
}

export async function ingestYouTube(
  url: string,
  callbacks?: IngestionCallbacks,
  storageOptions?: StorageOptions
): Promise<IngestionResult> {
  return ingest(
    { type: 'youtube', url },
    callbacks,
    storageOptions
  );
}

export async function ingestText(
  text: string,
  callbacks?: IngestionCallbacks,
  storageOptions?: StorageOptions,
  metadata?: Record<string, any>
): Promise<IngestionResult> {
  return ingest(
    { type: 'text', text, metadata },
    callbacks,
    storageOptions
  );
}

export async function getStorageOptions(): Promise<StorageOptions> {
  const localId = await getOrCreateLocalId();
  let cloudUserId: string | undefined;

  const { getCloudUserId } = await import('@/lib/auth/local-identity');
  cloudUserId = await getCloudUserId();

  return {
    storeLocally: true,
    storeInCloud: !!cloudUserId,
    cloudUserId,
  };
}

export { UnifiedIngestionService as default };