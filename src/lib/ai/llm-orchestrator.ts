import { LocalLLMProvider } from './providers/local';
import { CloudLLMProvider } from './providers/cloud';
import { useSettings } from '@/store/use-settings';
import { LLMProvider, AIProviderType } from './types';

class LLMOrchestrator {
    private providers: Map<AIProviderType, LLMProvider> = new Map();

    constructor() {
        this.providers.set('webgpu', new LocalLLMProvider());
        this.providers.set('wasm', new LocalLLMProvider()); 
        this.providers.set('cloud', new CloudLLMProvider());
    }

    async getActiveProvider(): Promise<LLMProvider> {
        const { provider } = useSettings.getState();

        
        console.log(`[Orchestrator] Requested provider: ${provider}`);

        let activeProvider = this.providers.get(provider);

        
        
        if (!activeProvider) {
            console.warn(`[Orchestrator] Provider "${provider}" not in Map — falling back to cloud.`);
            activeProvider = this.providers.get('cloud');
        }

        if (!activeProvider) {
            console.error(`[Orchestrator] ERROR: No provider available for "${provider}"`);
            throw new Error("Provider not found");
        }

        console.log(`[Orchestrator] Attempting to initialize ${provider}...`);
        const isReady = await activeProvider.initialize();

        
        console.log(`[Orchestrator] Initialization result for ${provider}: ${isReady}`);

        if (!isReady) {
            
            console.error(`[Orchestrator] CRITICAL: ${provider} failed to initialize. Check API keys in .env.local`);

            if (provider === 'cloud') {
                throw new Error(
                    `Cloud AI provider failed to initialize.\n\n` +
                    `**Most likely causes:**\n` +
                    `1. Dev server needs restart after adding API keys to .env.local\n` +
                    `2. No API key set for selected provider (check Settings → AI Provider)\n` +
                    `3. Wrong provider selected (e.g., "Gemini" but only Groq key exists)\n\n` +
                    `**Fix:** Restart dev server (Ctrl+C → npm run dev), then verify in Settings.\n\n` +
                    `*Local WebGPU models (1-3B params) cannot match cloud model quality for tutoring.*`
                );
            }

            throw new Error(`Provider ${provider} failed to initialize. Please check settings.`);
        }

        return activeProvider;
    }
}

export const orchestrator = new LLMOrchestrator();