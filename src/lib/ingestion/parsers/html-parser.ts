import { ParsedContent } from '../types';

const CORS_PROXY_URL = 'https://r.jina.ai/http://';

function extractTextFromHTML(html: string, sourceUrl: string): ParsedContent {
  const doc = new DOMParser().parseFromString(html, 'text/html');


  const selectorsToRemove = [
    'script',
    'style',
    'nav',
    'footer',
    'header',
    'aside',
    '.advertisement',
    '.ad',
    '.sidebar',
    '.menu',
    '.navigation',
    '[role="banner"]',
    '[role="navigation"]',
    '[role="complementary"]',
  ];

  selectorsToRemove.forEach(selector => {
    doc.querySelectorAll(selector).forEach(el => el.remove());
  });


  let mainContent = doc.querySelector('main') ||
    doc.querySelector('article') ||
    doc.querySelector('[role="main"]') ||
    doc.querySelector('.content') ||
    doc.querySelector('.post') ||
    doc.querySelector('.entry') ||
    doc.body;


  const title = doc.querySelector('title')?.textContent?.trim() ||
    doc.querySelector('h1')?.textContent?.trim() ||
    'Untitled';


  const author = doc.querySelector('[rel="author"]')?.textContent?.trim() ||
    doc.querySelector('.author')?.textContent?.trim() ||
    doc.querySelector('meta[name="author"]')?.getAttribute('content') ||
    '';


  const text = mainContent
    ? mainContent.textContent || ''
    : doc.body.textContent || '';

  const cleanText = text
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n\n')
    .trim();

  if (cleanText.length < 100) {
    throw new Error('Could not extract enough meaningful text from the page.');
  }

  return {
    text: cleanText,
    metadata: {
      title,
      author,
      sourceUrl,
      extractedAt: new Date().toISOString(),
    },
  };
}

export async function parseURL(url: string): Promise<ParsedContent> {

  try {
    new URL(url);
  } catch {
    throw new Error('Invalid URL format.');
  }

  try {
    const proxyUrl = `${CORS_PROXY_URL}${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText}`);
    }

    const data = await response.json();
    const html = data.contents;

    if (!html) {
      throw new Error('No content received from the URL.');
    }

    return extractTextFromHTML(html, url);
  } catch (error: any) {
    console.error('URL parsing error:', error);
    throw new Error(error.message || 'Failed to parse URL content.');
  }
}

export function validateURL(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}