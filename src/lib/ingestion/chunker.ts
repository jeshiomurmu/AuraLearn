import { CHUNK_SIZE, CHUNK_OVERLAP } from '@/lib/ai/constants';

export function chunkText(
  text: string,
  size: number = CHUNK_SIZE,
  overlap: number = CHUNK_OVERLAP
): string[] {
  const chunks: string[] = [];
  let offset = 0;
  const textLength = text.length;

  while (offset < textLength) {
    const end = Math.min(offset + size, textLength);
    chunks.push(text.slice(offset, end));
    offset += size - overlap;
  }

  return chunks;
}

export function chunkTextByWords(
  text: string,
  maxWords: number = 200,
  overlapWords: number = 50
): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  let i = 0;

  while (i < words.length) {
    const end = Math.min(i + maxWords, words.length);
    chunks.push(words.slice(i, end).join(' '));
    i += maxWords - overlapWords;
  }

  return chunks;
}

export function estimateTokenCount(text: string): number {
  return Math.ceil(text.length / 4);
}

export function validateChunkSize(chunk: string, maxTokens: number = 512): boolean {
  return estimateTokenCount(chunk) <= maxTokens;
}