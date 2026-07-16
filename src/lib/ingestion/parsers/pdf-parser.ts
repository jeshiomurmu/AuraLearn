import { ParsedContent } from '../types';

export async function parsePDF(file: File): Promise<ParsedContent> {
  try {

    const pdfjs = await import('pdfjs-dist');

    pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({
      data: arrayBuffer,
      useSystemFonts: true,
      disableFontFace: true,
    });

    const pdf = await loadingTask.promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items
        .map((item: any) => item.str || '')
        .filter(Boolean);
      fullText += strings.join(' ') + '\n\n';
    }

    if (!fullText.trim()) {
      throw new Error('The PDF appears to be empty or contains only scanned images.');
    }

    return {
      text: fullText.trim(),
      metadata: {
        pageCount: pdf.numPages,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      },
    };
  } catch (error: any) {
    console.error('PDF parsing error:', error);
    throw new Error(error.message || 'Failed to parse PDF file.');
  }
}

export function validatePDFFile(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

export async function getPDFMetadata(file: File): Promise<{ pageCount: number; fileSize: number }> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  return {
    pageCount: pdf.numPages,
    fileSize: file.size,
  };
}