export type EducationLevel = 'High School' | 'Undergraduate' | 'Graduate' | 'PhD';

export type SocraticDepth = 'high' | 'moderate' | 'minimal';
export type Scaffolding = 'extensive' | 'moderate' | 'light' | 'minimal';
export type CitationStyle = 'MLA' | 'APA' | 'Chicago' | 'IEEE';

export interface EducationLevelProfile {
  level: EducationLevel;

  label: string;

  audience: string;

  socraticDepth: SocraticDepth;

  scaffolding: Scaffolding;

  citationStyle: CitationStyle;

  bloomLevels: string[];

  readingGrade: number;

  vocabulary: string;

  guidance: string;

  retrieval: { topK: number; minSimilarity: number };
}

export const DEFAULT_EDUCATION_LEVEL: EducationLevel = 'Undergraduate';

export const EDUCATION_LEVELS: Record<EducationLevel, EducationLevelProfile> = {
  'High School': {
    level: 'High School',
    label: 'High School (Grades 9–12)',
    audience: 'a high-school student building foundational understanding',
    socraticDepth: 'high',
    scaffolding: 'extensive',
    citationStyle: 'MLA',
    bloomLevels: ['Remember', 'Understand', 'Apply'],
    readingGrade: 10,
    vocabulary:
      'Use plain, everyday vocabulary. Introduce each technical term with a short, concrete definition.',
    guidance:
      'Use simple vocabulary and a high volume of relatable analogies. Be very encouraging and break complex concepts into small, digestible steps. Check for understanding often before moving on.',
    retrieval: { topK: 3, minSimilarity: 0.78 },
  },
  Undergraduate: {
    level: 'Undergraduate',
    label: 'Undergraduate',
    audience: 'an undergraduate student developing subject fluency',
    socraticDepth: 'moderate',
    scaffolding: 'moderate',
    citationStyle: 'APA',
    bloomLevels: ['Understand', 'Apply', 'Analyze'],
    readingGrade: 13,
    vocabulary:
      'Use standard academic terminology; define specialised jargon the first time it appears.',
    guidance:
      'Use academic terminology with moderate scaffolding. Focus on foundational principles and their applications, and connect new ideas to prerequisite concepts the student likely already knows.',
    retrieval: { topK: 5, minSimilarity: 0.75 },
  },
  Graduate: {
    level: 'Graduate',
    label: 'Graduate',
    audience: 'a graduate student engaged in critical synthesis',
    socraticDepth: 'minimal',
    scaffolding: 'light',
    citationStyle: 'Chicago',
    bloomLevels: ['Analyze', 'Evaluate', 'Create'],
    readingGrade: 16,
    vocabulary:
      'Use advanced technical language freely; assume command of the field’s core vocabulary.',
    guidance:
      'Use advanced technical language with light scaffolding. Focus on critical synthesis, competing frameworks, research gaps, and theoretical nuance rather than definitions.',
    retrieval: { topK: 8, minSimilarity: 0.7 },
  },
  PhD: {
    level: 'PhD',
    label: 'PhD / Doctoral',
    audience: 'a doctoral researcher operating at the frontier of the field',
    socraticDepth: 'minimal',
    scaffolding: 'minimal',
    citationStyle: 'IEEE',
    bloomLevels: ['Evaluate', 'Create'],
    readingGrade: 18,
    vocabulary:
      'Use expert-level discourse and precise terminology; do not define standard concepts.',
    guidance:
      'Assume deep foundational knowledge. Engage in high-level critical analysis, peer-review–style questioning, methodological critique, and cutting-edge theoretical exploration. Surface assumptions and limitations rather than settled facts.',
    retrieval: { topK: 10, minSimilarity: 0.65 },
  },
};

export function getLevelProfile(level?: string | null): EducationLevelProfile {
  if (level && level in EDUCATION_LEVELS) {
    return EDUCATION_LEVELS[level as EducationLevel];
  }
  return EDUCATION_LEVELS[DEFAULT_EDUCATION_LEVEL];
}

export function buildEducationDirective(level?: string | null): string {
  const p = getLevelProfile(level);
  return [
    `STUDENT PROFILE — ${p.label}:`,
    `You are teaching ${p.audience}.`,
    `- Depth & vocabulary: ${p.vocabulary}`,
    `- Scaffolding (${p.scaffolding}): ${p.guidance}`,
    `- Socratic questioning: ${p.socraticDepth}.`,
    `- Aim the prose at roughly a US grade-${p.readingGrade} reading level.`,
    `- Pitch questions and assessment at these Bloom's tiers: ${p.bloomLevels.join(', ')}.`,
    `- When citing sources, prefer ${p.citationStyle} style (defer to the field's convention when it differs).`,
  ].join('\n');
}

export function retrievalParamsForLevel(level?: string | null): {
  topK: number;
  minSimilarity: number;
} {
  return getLevelProfile(level).retrieval;
}
