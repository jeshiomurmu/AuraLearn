import { ParsedContent } from '../types';

const SUPPORTED_TEXT_TYPES = [
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'text/x-markdown',
];

const SUPPORTED_EXTENSIONS = ['.txt', '.md', '.markdown', '.csv', '.json', '.log'];

export function parseText(text: string, metadata: Record<string, any> = {}): ParsedContent {
  if (!text || text.trim().length === 0) {
    throw new Error('Text content is empty.');
  }


  const cleanText = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (cleanText.length < 10) {
    throw new Error('Text content is too short to be meaningful.');
  }

  return {
    text: cleanText,
    metadata: {
      ...metadata,
      characterCount: cleanText.length,
      wordCount: cleanText.split(/\s+/).length,
      lineCount: cleanText.split('\n').length,
      parsedAt: new Date().toISOString(),
    },
  };
}

export async function parseTextFile(file: File): Promise<ParsedContent> {
  const text = await file.text();
  return parseText(text, {
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
  });
}

export function validateTextFile(file: File): boolean {

  if (SUPPORTED_TEXT_TYPES.includes(file.type)) {
    return true;
  }


  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  return SUPPORTED_EXTENSIONS.includes(ext);
}

export function getSupportedExtensions(): string[];
export function getSupportedExtensions(): string[] {
  return [...SUPPORTED_EXTENSIONS];
}

export function getSupportedMimeTypes(): string[] {
  return [...SUPPORTED_TEXT_TYPES];
}