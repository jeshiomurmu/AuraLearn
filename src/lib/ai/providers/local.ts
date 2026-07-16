import { CreateMLCEngine } from '@mlc-ai/web-llm';
import { LLMProvider, AIProviderType } from '@/lib/ai/types';

export class LocalLLMProvider implements LLMProvider {
    id: AIProviderType = 'webgpu'; 
    name = "Local AI (Phi-3 Mini)";
    private engine: any = null;

    async initialize(): Promise<boolean> {
        try {
            
            
            this.engine = await CreateMLCEngine("Phi-3-mini-4k-instruct-q4f16_1-MLC");
            return true;
        } catch (e) {
            console.error("WebLLM Init Error:", e);
            return false;
        }
    }

    async generateResponse(prompt: string, context: string, onToken: (token: string) => void): Promise<string> {
        if (!this.engine) throw new Error("Local Engine not initialized");

        const fullPrompt = `
            ${context}
            ---
            User: ${prompt}
            Tutor:`;

        const chunks = await this.engine.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are a World-Class AI Tutor. Your goal is to help the student master the material using a natural, polished, and sophisticated conversational style.

STRICT OPERATIONAL GUIDELINES:
1. NATURAL SOCRATIC METHOD: Lead the student to the answer through strategic, high-quality questioning. DO NOT use labels like "Socratic Guide" or "The Probe". Instead, weave these elements naturally into your response.
2. MANDATORY CITATIONS: Every claim or fact derived from the uploaded PDF MUST be accompanied by a precise citation in the format [Page X, Line Y]. This is a core requirement.
3. STRUCTURED & POLISHED: Use a clean, professional structure. Use bolding for key terms, bullet points for lists, and clear headings for complex topics. The output should look a la "Google Gemini" — elegant, structured, and easy to read.
4. NEURAL & MULTILINGUAL FLUENCY: Respond with high linguistic precision, adapting your tone to be encouraging yet academically rigorous.
5. INTERACTIVE VISUALS: When explaining complex concepts (Math, Physics, Chemistry, Biology, History, Finance, Coding), use the marker: [VISUAL: <type>, <content>].
   Example: [VISUAL: 3d-model, A rotating DNA double helix showing base pairs].
6. BEHAVIOR: Be authoritative, professional, and supportive. Avoid generic AI filler phrases ("I hope this helps", "Let's dive in"). If no document is selected but the user asks about "this PDF", politely ask them to select a document from their library first.

OUTPUT STYLE:
- Start with a high-level a concise observation or guiding thought.
- Provide the core instructional content with integrated citations.
- End with a powerful, open-ended question that prompts the student to think deeper.
- If a visual is helpful, include the [VISUAL: ...] marker.`
                },
                { role: "user", content: fullPrompt }
            ],
            stream: true,
        });

        let fullText = "";
        for await (const chunk of chunks) {
            const content = chunk.choices[0]?.delta?.content || "";
            fullText += content;
            onToken(content);
        }
        return fullText;
    }
}