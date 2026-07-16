import { parsePDF as extractTextFromPDF } from '@/lib/ingestion/parsers/pdf-parser';
import { chunkText } from '@/lib/ingestion/chunker';
import { getEmbedding, cosineSimilarity, EMBEDDING_DIM } from '@/lib/ai/embeddings';
import { db } from '@/lib/db/indexdb';
import { orchestrator } from '@/lib/ai/llm-orchestrator';
import { ingestFile, ingestText } from '@/lib/ingestion';


export async function processAndStoreText(
    text: string,
    metadata: { name: string, pageCount?: number, file?: Blob },
    onProgress: (message: string, percent: number) => void
) {
    try {
        onProgress("Generating Global Overview...", 20);
        let globalSummary = "";
        try {
            const provider = await orchestrator.getActiveProvider();
            const summaryText = text.slice(0, 15000);
            globalSummary = await provider.generateResponse(
                `Provide a concise, high-level overview of this document. Identify the main subject, purpose, and key themes. This will be used as a global context for a tutor AI. \n\nText: ${summaryText}`,
                "",
                () => { }
            );
        } catch (e) {
            console.error("Summary generation failed:", e);
            globalSummary = "No global summary available.";
        }

        onProgress("Saving metadata...", 30);
        const docId = await db.documents.add({
            name: metadata.name,
            uploadDate: Date.now(),
            totalPages: metadata.pageCount || 1,
            summary: globalSummary,
        });

        
        if (metadata.file) {
            await db.files.add({
                docId,
                blob: metadata.file,
                mimeType: metadata.file.type || 'application/pdf',
            });
        }

        onProgress("Splitting text...", 40);
        const chunks = chunkText(text);
        const chunkData = [];

        for (let i = 0; i < chunks.length; i++) {
            const progress = 40 + Math.floor((i / chunks.length) * 55);
            onProgress(`Processing chunk ${i + 1}/${chunks.length}`, progress);

            await new Promise(r => setTimeout(r, 1));
            const embedding = await getEmbedding(chunks[i]);
            chunkData.push({
                docId: docId,
                text: chunks[i],
                embedding: embedding,
                embeddingDim: EMBEDDING_DIM,
                pageNumber: Math.floor(i / 5) + 1,
            });
        }

        onProgress("Finalizing database...", 95);
        await db.chunks.bulkAdd(chunkData);
        onProgress("Complete!", 100);
        return docId;
    } catch (e: any) {
        throw new Error(e.message || "Text Processing Failed");
    }
}

export async function processAndStorePDF(
    file: File,
    onProgress: (message: string, percent: number) => void
) {
    try {
        onProgress("Extracting text...", 10);
        const parsed = await extractTextFromPDF(file);
        return await processAndStoreText(parsed.text, { name: file.name, pageCount: parsed.metadata.pageCount, file }, onProgress);
    } catch (e: any) {
        throw new Error(e.message || "PDF Processing Failed");
    }
}

export async function retrieveRelevantContext(query: string, docId?: number, topK = 3) {
    try {
        
        const queryEmbedding = await getEmbedding(query);

        
        if (queryEmbedding.length !== EMBEDDING_DIM) {
            throw new Error(`Query embedding dimension mismatch: expected ${EMBEDDING_DIM}, got ${queryEmbedding.length}`);
        }

        
        let globalSummary = "";
        if (docId) {
            const doc = await db.documents.get(docId);
            if (doc?.summary) {
                globalSummary = `DOCUMENT OVERVIEW: ${doc.summary}\n\n`;
            }
        }

        
        const allChunks = docId
            ? await db.chunks.where("docId").equals(docId).toArray()
            : await db.chunks.toArray();

        console.log(`[RAG] Retrieving context for docId: ${docId}. Found ${allChunks.length} chunks.`);

        if (allChunks.length === 0) {
            return globalSummary || "No relevant document context found in the database.";
        }

        
        const scoredChunks = await Promise.all(
            allChunks.map(async (chunk) => {
                if (chunk.embeddingDim && chunk.embeddingDim !== EMBEDDING_DIM) {
                    console.warn(`[RAG] Chunk ${chunk.id} has dimension ${chunk.embeddingDim}, expected ${EMBEDDING_DIM}. Skipping.`);
                    return { text: chunk.text, score: -1 };
                }
                return {
                    text: chunk.text,
                    score: await cosineSimilarity(queryEmbedding, chunk.embedding),
                };
            })
        );

        
        const topChunks = scoredChunks
            .sort((a, b) => b.score - a.score)
            .slice(0, topK)
            .map(c => c.text)
            .join("\n---\n");

        return `${globalSummary}SPECIFIC CONTEXT:\n${topChunks}`;
    } catch (e: any) {
        console.error("Retrieval Error:", e);
        return "Error occurred while retrieving context.";
    }
}