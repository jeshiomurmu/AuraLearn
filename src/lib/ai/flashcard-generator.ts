import { orchestrator } from '@/lib/ai/llm-orchestrator';
import { retrieveRelevantContext } from '@/lib/ai/rag-pipeline';
import { db } from '@/lib/db/indexdb';
import { Flashcard } from '@/lib/db/indexdb';

export async function generateCardsForDocument(docId: number): Promise<Flashcard[]> {
    try {
        const provider = await orchestrator.getActiveProvider();

        
        
        const context = await retrieveRelevantContext("Key concepts, important definitions, and main takeaways from this document", docId, 10);

        const prompt = `You are an expert educational content creator. Based on the provided document context, generate a set of high-quality flashcards for a student.

        Each flashcard must consist of:
        1. A clear, concise question that tests a specific concept.
        2. A comprehensive but concise answer.

        OUTPUT FORMAT:
        You must output ONLY a valid JSON array of objects. Do not include markdown formatting, explanations, or preamble.

        Example:
        [
          { "question": "What is the powerhouse of the cell?", "answer": "The Mitochondrion" },
          { "question": "Define Photosynthesis.", "answer": "The process by which green plants and some other organisms use sunlight to synthesize foods from carbon dioxide and water." }
        ]

        CONTEXT:
        ${context}`;

        const response = await provider.generateResponse(prompt, "", () => {});

        
        const cleanedResponse = response.replace(/```json\n?|```/g, "").trim();

        const parsedCards = JSON.parse(cleanedResponse);

        if (!Array.isArray(parsedCards)) {
            throw new Error("AI did not return an array of flashcards.");
        }

        
        const flashcards: Flashcard[] = parsedCards.map((card: any) => ({
            docId,
            question: card.question,
            answer: card.answer,
            interval: 0,
            repetition: 0,
            easeFactor: 2.5,
            nextReview: Date.now(),
            createdAt: Date.now(),
        }));

        return flashcards;
    } catch (error) {
        console.error("Flashcard Generation Error:", error);
        throw new Error("Failed to generate flashcards. Please try again.");
    }
}

export async function saveFlashcards(cards: Flashcard[]) {
    return await db.flashcards.bulkAdd(cards);
}
