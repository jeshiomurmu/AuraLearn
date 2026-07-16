import { LLMProvider, AIProviderType, CloudProviderType, CLOUD_PROVIDERS } from '@/lib/ai/types';
import { useSettings } from '@/store/use-settings';
import { buildTutorSystemPrompt } from '@/lib/ai/tutor-prompt';

export class CloudLLMProvider implements LLMProvider {
    id: AIProviderType = 'cloud';
    name = 'Universal Cloud AI';

    private getDefaultBaseURL(provider: CloudProviderType): string {
        return CLOUD_PROVIDERS[provider]?.baseURL || '';
    }

    private getDefaultModel(provider: CloudProviderType): string {
        return CLOUD_PROVIDERS[provider]?.defaultModel || '';
    }

    async initialize(): Promise<boolean> {
        
        
        
        return true;
    }

    async generateResponse(
        prompt: string,
        context: string,
        onToken: (token: string) => void
    ): Promise<string> {
        const { cloudProvider, cloudSettings, educationLevel } = useSettings.getState();
        const settings = cloudSettings[cloudProvider];

        
        const apiKey = settings?.apiKey?.trim();
        const baseURL = settings?.baseURL || this.getDefaultBaseURL(cloudProvider);
        const model = settings?.model || this.getDefaultModel(cloudProvider);
        const temperature = settings?.temperature ?? 0.6;

        const response = apiKey
            ? await fetch(`${baseURL.replace(/\/+$/, '')}/chat/completions`, {
                  method: 'POST',
                  headers: {
                      Authorization: `Bearer ${apiKey}`,
                      'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                      model,
                      messages: [
                          { role: 'system', content: buildTutorSystemPrompt(context, educationLevel) },
                          { role: 'user', content: prompt },
                      ],
                      stream: true,
                      temperature,
                  }),
              })
            : await fetch('/api/ai/complete', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                      provider: cloudProvider,
                      model,
                      baseURL,
                      prompt,
                      context,
                      educationLevel,
                      temperature,
                  }),
              });

        if (!response.ok) {
            let message = response.statusText;
            try {
                const data = await response.json();
                message = data?.error?.message || data?.error || message;
            } catch {
                
            }
            if (!apiKey && response.status === 501) {
                throw new Error(
                    'No cloud API key is configured. Add your own key in Settings → AI, or switch to the on-device model.'
                );
            }
            throw new Error(`Cloud AI error: ${message}`);
        }

        return this.readSSE(response, onToken);
    }

    
    
    private async readSSE(response: Response, onToken: (token: string) => void): Promise<string> {
        const reader = response.body?.getReader();
        if (!reader) throw new Error('Failed to create response reader.');

        const decoder = new TextDecoder();
        let fullText = '';
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || trimmed === 'data: [DONE]') continue;
                if (!trimmed.startsWith('data: ')) continue;
                try {
                    const data = JSON.parse(trimmed.slice(6));
                    const content = data.choices?.[0]?.delta?.content || '';
                    if (content) {
                        fullText += content;
                        onToken(content);
                    }
                } catch {
                    
                }
            }
        }

        return fullText;
    }
}
