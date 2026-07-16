import { ParsedContent } from '../types';

const YOUTUBE_API_URL = '/api/youtube/transcript';

export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&\n]+)/,
    /(?:youtu\.be\/)([^&\n]+)/,
    /(?:youtube\.com\/embed\/)([^&\n]+)/,
    /(?:youtube\.com\/v\/)([^&\n]+)/,
    /(?:youtube\.com\/shorts\/)([^&\n]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

export function validateYouTubeURL(url: string): boolean {
  return extractVideoId(url) !== null;
}

export async function parseYouTube(url: string): Promise<ParsedContent> {
  const videoId = extractVideoId(url);

  if (!videoId) {
    throw new Error('Invalid YouTube URL. Could not extract video ID.');
  }

  try {
    const response = await fetch(`${YOUTUBE_API_URL}?v=${videoId}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('No transcript available for this video.');
      }
      throw new Error(`Failed to fetch transcript: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.transcript || data.transcript.length === 0) {
      throw new Error('No transcript content found for this video.');
    }

    const transcriptText = data.transcript
      .map((item: { text: string; start: number; duration: number }) => {
        const minutes = Math.floor(item.start / 60);
        const seconds = Math.floor(item.start % 60);
        return `[${minutes}:${seconds.toString().padStart(2, '0')}] ${item.text}`;
      })
      .join('\n');

    return {
      text: transcriptText,
      metadata: {
        videoId,
        sourceUrl: url,
        title: data.title || `YouTube Video ${videoId}`,
        channel: data.channel || 'Unknown',
        duration: data.duration || 0,
        language: data.language || 'en',
        extractedAt: new Date().toISOString(),
      },
    };
  } catch (error: any) {
    console.error('YouTube parsing error:', error);
    throw new Error(error.message || 'Failed to fetch YouTube transcript.');
  }
}

export async function parseYouTubeMock(url: string): Promise<ParsedContent> {
  const videoId = extractVideoId(url);

  if (!videoId) {
    throw new Error('Invalid YouTube URL.');
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  const mockTranscript = `[Sourced from YouTube Video ${videoId}]\n\n` +
    `This is a simulated transcript of the video. In the actual implementation, ` +
    `the server-side endpoint would use a library like youtube-transcript ` +
    `to retrieve the full text content, which would then be passed to the RAG pipeline.\n\n` +
    `Video ID: ${videoId}\n` +
    `URL: ${url}\n\n` +
    `To enable real transcripts, implement the /api/youtube/transcript endpoint ` +
    `using a library like 'youtube-transcript' or YouTube Data API v3.`;

  return {
    text: mockTranscript,
    metadata: {
      videoId,
      sourceUrl: url,
      title: `YouTube Video ${videoId} (Mock)`,
      channel: 'Mock Channel',
      isMock: true,
      extractedAt: new Date().toISOString(),
    },
  };
}