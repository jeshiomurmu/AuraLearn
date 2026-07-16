export type AIProviderType = 'webgpu' | 'wasm' | 'cloud';

export type CloudProviderType =
    | 'openai'
    | 'anthropic'
    | 'gemini'
    | 'groq'
    | 'nvidia'
    | 'mistral'
    | 'deepseek'
    | 'openrouter'
    | 'xai'
    | 'custom';

export interface CloudProviderMeta {
    label: string;
    baseURL: string;
    defaultModel: string;

    envVars: string[];
}

export const CLOUD_PROVIDERS: Record<CloudProviderType, CloudProviderMeta> = {
    openai: {
        label: 'OpenAI (GPT)',
        baseURL: 'https://api.openai.com/v1',
        defaultModel: 'gpt-4o',
        envVars: ['NEXT_PUBLIC_OPENAI_API_KEY', 'OPENAI_API_KEY'],
    },
    anthropic: {
        label: 'Anthropic (Claude)',
        baseURL: 'https://api.openai.com/v1',
        defaultModel: 'claude-3-5-sonnet-20240620',
        envVars: ['NEXT_PUBLIC_ANTHROPIC_API_KEY', 'ANTHROPIC_API_KEY'],
    },
    gemini: {
        label: 'Google Gemini',
        baseURL: 'https://api.openai.com/v1',
        defaultModel: 'gemini-1.5-flash',
        envVars: ['NEXT_PUBLIC_GOOGLE_GEMINI_API_KEY', 'GOOGLE_GEMINI_API_KEY', 'NEXT_PUBLIC_GEMINI_API_KEY', 'GEMINI_API_KEY'],
    },
    groq: {
        label: 'Groq',
        baseURL: 'https://api.openai.com/v1',
        defaultModel: 'llama-3.1-8b-instant',
        envVars: ['NEXT_PUBLIC_GROQ_API_KEY', 'GROQ_API_KEY', 'GROK_API_KEY'],
    },
    nvidia: {
        label: 'NVIDIA NIM',
        baseURL: 'https://api.openai.com/v1',
        defaultModel: 'meta/llama-3.1-8b-instruct',
        envVars: ['NEXT_PUBLIC_NVIDIA_API_KEY', 'NVIDIA_API_KEY', 'NVIDIA_NIM_API_KEY'],
    },
    mistral: {
        label: 'Mistral AI',
        baseURL: 'https://api.openai.com/v1',
        defaultModel: 'mistral-large-latest',
        envVars: ['NEXT_PUBLIC_MISTRAL_API_KEY', 'MISTRAL_API_KEY'],
    },
    deepseek: {
        label: 'DeepSeek',
        baseURL: 'https://api.openai.com/v1',
        defaultModel: 'deepseek-chat',
        envVars: ['NEXT_PUBLIC_DEEPSEEK_API_KEY', 'DEEPSEAK_API_KEY'],
    },
    openrouter: {
        label: 'OpenRouter',
        baseURL: 'https://api.openai.com/v1',
        defaultModel: 'openai/gpt-4o-mini',
        envVars: ['NEXT_PUBLIC_OPENROUTER_API_KEY', 'OPENROUTER_API_KEY'],
    },
    xai: {
        label: 'xAI (Grok)',
        baseURL: 'https://api.openai.com/v1',
        defaultModel: 'grok-2-latest',
        envVars: ['NEXT_PUBLIC_XAI_API_KEY', 'XAI_API_KEY'],
    },
    custom: {
        label: 'Custom (OpenAI-compatible)',
        baseURL: '',
        defaultModel: '',
        envVars: ['NEXT_PUBLIC_CUSTOM_API_KEY', 'CUSTOM_API_KEY'],
    },
};

export const CLOUD_PROVIDER_LIST: { id: CloudProviderType; label: string }[] =
    (Object.keys(CLOUD_PROVIDERS) as CloudProviderType[]).map((id) => ({
        id,
        label: CLOUD_PROVIDERS[id].label,
    }));

export interface LLMResponse {
    text: string;
    isStreaming: boolean;
    provider: AIProviderType;
}

export interface ProviderConfig {
    apiKey: string;
    baseURL: string;
    model: string;
    temperature: number;
    maxTokens: number;
    id: string;
    name: string;
    defaultModel: string;
    supportedModels: string[];
}

export interface LLMProvider {
    id: AIProviderType;
    name: string;
    initialize(): Promise<boolean>;
    generateResponse(prompt: string, context: string, onToken: (token: string) => void): Promise<string>;
}