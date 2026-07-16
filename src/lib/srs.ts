export type SRSQuality = 0 | 1 | 2 | 3 | 4;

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

export function calculateNextReview(card: Flashcard, quality: SRSQuality): Flashcard {
    let { interval, repetition, easeFactor } = card;

    if (quality >= 3) {

        if (repetition === 0) {
            interval = 1;
        } else if (repetition === 1) {
            interval = 6;
        } else {
            interval = Math.round(interval * easeFactor);
        }

        repetition++;

        easeFactor = easeFactor + (0.1 - (5 - quality) * 0.08);
    } else {

        repetition = 0;
        interval = 1;
    }

    if (easeFactor < 1.3) easeFactor = 1.3;

    const nextReview = Date.now() + interval * 24 * 60 * 60 * 1000;

    return {
        ...card,
        interval,
        repetition,
        easeFactor,
        nextReview
    };
}
