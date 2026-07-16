import { pipeline, env } from '@huggingface/transformers';
import { EMBEDDING_DIM, EMBEDDING_MODEL, EMBEDDING_MODEL_ID, validateEmbeddingDimension } from '@/lib/ai/constants';


env.allowLocalModels = true;   
env.allowRemoteModels = false;  


env.localModelPath = '/models/';

let embeddingPipeline: any = null;

export { EMBEDDING_DIM, EMBEDDING_MODEL, EMBEDDING_MODEL_ID, validateEmbeddingDimension } from '@/lib/ai/constants';

export async function initAI(onProgress: (msg: string, p: number) => void): Promise<void> {
    if (embeddingPipeline) {
        onProgress("AI Engine Ready", 100);
        return;
    }

    try {
        onProgress("Loading local embedding model...", 10);

        
        embeddingPipeline = await pipeline('feature-extraction', EMBEDDING_MODEL_ID, {
            dtype: 'fp32', 
            progress_callback: (data: any) => {
                if (data.status === 'progress') {
                    onProgress(`Loading model assets...`, data.progress);
                }
            }
        });

        onProgress("AI Engine Ready", 100);
    } catch (error: any) {
        console.error("Failed to initialize local AI embedding pipeline:", error);
        throw new Error(`Failed to load local model assets. Verify your public/models folder setup. Details: ${error.message}`);
    }
}

export async function getEmbedding(text: string): Promise<number[]> {
    try {
        if (!embeddingPipeline) {
            throw new Error("AI Embedding Engine has not been initialized yet.");
        }

        
        const output = await embeddingPipeline(text, { pooling: 'mean', normalize: true });
        const embedding = Array.from(output.data) as number[];

        
        validateEmbeddingDimension(embedding, 'getEmbedding output');

        return embedding;
    } catch (error: any) {
        console.error("Embedding Generation Error:", error);
        throw new Error(`AI Engine failed to process text chunk: ${error.message}`);
    }
}

export async function cosineSimilarity(vecA: number[], vecB: number[]): Promise<number> {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
    
    if (vecA.length !== EMBEDDING_DIM || vecB.length !== EMBEDDING_DIM) {
        console.warn(`cosineSimilarity: vectors have unexpected dimension (${vecA.length}, ${vecB.length}), expected ${EMBEDDING_DIM}`);
    }
    let dot = 0, mA = 0, mB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dot += vecA[i] * vecB[i];
        mA += vecA[i] * vecA[i];
        mB += vecB[i] * vecB[i];
    }
    return dot / (Math.sqrt(mA) * Math.sqrt(mB) || 1);
}